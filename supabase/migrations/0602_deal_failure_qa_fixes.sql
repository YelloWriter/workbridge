-- 2.3 거래 실패 시나리오 QA 보완(지은):
-- 1) 에스크로 환불 시 프로젝트·계약 종료(cancelled) 및 프리랜서 알림 연동 (#113)
-- 2) 양측 서명 완료(signed) 후 미결제 계약 해지 RPC 추가 (#114)
-- 3) 금액 합의 결렬 지원자에게 의뢰인이 새 합의 금액 재제안 RPC 및 다회차 알림 키 지원 (#115, #117)
begin;

-- 수락 시 중복 알림을 만들던 0403 트리거를 제거하고 RPC에서 단일 알림만 보낸다.
drop trigger if exists applications_notify_amount_proposed on public.applications;

-- 1. 지원자 최초 수락 (다회차 협상과 충돌하지 않도록 라운드 시각을 event_key에 포함)
create or replace function public.accept_application(p_application_id uuid, p_agreed_amount numeric)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_project_id uuid;
  v_project public.projects%rowtype;
  v_app public.applications%rowtype;
  v_other record;
  v_now timestamptz := clock_timestamp();
  v_round text := extract(epoch from v_now)::bigint::text;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  if p_agreed_amount is null or p_agreed_amount not between 1 and 999999999999
    or p_agreed_amount <> trunc(p_agreed_amount) then raise exception 'INVALID_INPUT' using errcode = '22023'; end if;

  select project_id into v_project_id from public.applications where id = p_application_id and deleted_at is null;
  select * into v_project from public.projects where id = v_project_id for update;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;

  if v_project.client_id <> auth.uid() or not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'client' and deleted_at is null
  ) then raise exception 'OWNER_REQUIRED' using errcode = '42501'; end if;

  select * into v_app from public.applications where id = p_application_id and deleted_at is null for update;
  if not found then raise exception 'APPLICATION_NOT_FOUND'; end if;

  if v_app.status = 'accepted' and v_project.status = 'contract_pending'
    and v_app.accepted_agreed_amount = p_agreed_amount then return v_app.id; end if;

  if v_app.status <> 'pending' then raise exception 'APPLICATION_ALREADY_DECIDED'; end if;
  if not exists (select 1 from public.profiles where id = v_app.freelancer_id
    and role = 'freelancer' and deleted_at is null) then raise exception 'APPLICANT_UNAVAILABLE'; end if;
  if v_project.status <> 'recruiting' then raise exception 'RECRUITMENT_CLOSED'; end if;

  update public.applications
    set status = 'accepted', accepted_agreed_amount = p_agreed_amount,
        accepted_at = v_now, updated_at = v_now
    where id = v_app.id;

  for v_other in
    update public.applications
      set status = 'rejected', reject_reason = 'auto', updated_at = v_now
      where project_id = v_project_id and status = 'pending' and deleted_at is null
      returning id, freelancer_id
  loop
    perform public.create_notification(
      v_other.freelancer_id,
      'application_auto_rejected',
      '지원 결과가 결정되었습니다',
      '다른 지원자가 선정되어 이번 지원이 종료되었습니다.',
      '/me/applications',
      'auto:' || v_other.id
    );
  end loop;

  update public.projects set status = 'contract_pending' where id = v_project_id;

  perform public.create_notification(
    v_app.freelancer_id,
    'application_accepted',
    '금액 합의가 시작되었습니다',
    '의뢰인이 제안 금액을 확인했습니다. 계약 목록에서 동의하거나 포기할 수 있습니다.',
    '/contracts#application-' || v_app.id,
    'accepted:' || v_app.id || ':' || v_round
  );
  perform public.create_notification(
    v_project.client_id,
    'application_accepted',
    '지원자 선정이 완료되었습니다',
    '다른 미처리 지원서는 자동 거절되었습니다. 선정한 지원자와 금액 합의를 진행해 주세요.',
    '/projects/' || v_project_id || '/applicants',
    'accepted-owner:' || v_app.id || ':' || v_round
  );
  return v_app.id;
end;
$$;

-- 2. 금액 합의 결렬(negotiation_failed)된 동일 지원자에게 의뢰인이 새 합의 금액 재제안
create or replace function public.repropose_application_amount(p_application_id uuid, p_agreed_amount numeric)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_project_id uuid;
  v_project public.projects%rowtype;
  v_app public.applications%rowtype;
  v_other record;
  v_now timestamptz := clock_timestamp();
  v_round text := extract(epoch from v_now)::bigint::text;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  if p_agreed_amount is null or p_agreed_amount not between 1 and 999999999999
    or p_agreed_amount <> trunc(p_agreed_amount) then raise exception 'INVALID_INPUT' using errcode = '22023'; end if;

  select project_id into v_project_id from public.applications where id = p_application_id and deleted_at is null;
  if v_project_id is null then raise exception 'APPLICATION_NOT_FOUND'; end if;

  select * into v_project from public.projects where id = v_project_id for update;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;

  if v_project.client_id <> auth.uid() or not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'client' and deleted_at is null
  ) then raise exception 'OWNER_REQUIRED' using errcode = '42501'; end if;

  select * into v_app from public.applications where id = p_application_id and deleted_at is null for update;
  if not found then raise exception 'APPLICATION_NOT_FOUND'; end if;

  if v_app.status = 'accepted' and v_project.status = 'contract_pending'
    and v_app.accepted_agreed_amount = p_agreed_amount then return v_app.id; end if;

  if v_project.status <> 'recruiting' then raise exception 'RECRUITMENT_CLOSED'; end if;
  if not (v_app.status = 'rejected' and v_app.reject_reason = 'negotiation_failed') then
    raise exception 'APPLICATION_NOT_NEGOTIABLE';
  end if;
  if not exists (select 1 from public.profiles where id = v_app.freelancer_id
    and role = 'freelancer' and deleted_at is null) then raise exception 'APPLICANT_UNAVAILABLE'; end if;
  if exists (
    select 1 from public.contracts
    where project_id = v_project_id and deleted_at is null and status <> 'cancelled'
  ) then
    raise exception 'CONTRACT_ALREADY_CREATED';
  end if;

  -- 이전 라운드에서 취소된 계약 행이 남아 있으면 소프트 삭제해 새 동의 시 새 계약이 생성되게 한다.
  update public.contracts
    set deleted_at = v_now
    where application_id = v_app.id and status = 'cancelled' and deleted_at is null;

  -- 재모집 중 새로 들어온 pending 지원이 있으면 2.3 정책에 따라 자동 거절 처리한다.
  for v_other in
    update public.applications
      set status = 'rejected', reject_reason = 'auto', updated_at = v_now
      where project_id = v_project_id and id <> v_app.id and status = 'pending' and deleted_at is null
      returning id, freelancer_id
  loop
    perform public.create_notification(
      v_other.freelancer_id,
      'application_auto_rejected',
      '지원 결과가 결정되었습니다',
      '다른 지원자가 선정되어 이번 지원이 종료되었습니다.',
      '/me/applications',
      'auto:' || v_other.id
    );
  end loop;

  update public.applications
    set status = 'accepted',
        reject_reason = null,
        accepted_agreed_amount = p_agreed_amount,
        accepted_at = v_now,
        updated_at = v_now
    where id = v_app.id;

  update public.projects set status = 'contract_pending' where id = v_project_id;

  perform public.create_notification(
    v_app.freelancer_id,
    'amount_proposed',
    '새 합의 금액이 제안되었습니다',
    '의뢰인이 새로운 합의 금액을 제안했습니다. 계약 목록에서 동의하거나 거부할 수 있습니다.',
    '/contracts#application-' || v_app.id,
    'reproposed:' || v_app.id || ':' || v_round
  );
  perform public.create_notification(
    v_project.client_id,
    'amount_proposed',
    '새 합의 금액을 제안했습니다',
    '프리랜서가 계약 목록에서 새 금액에 동의하면 계약 서명 단계로 넘어갑니다.',
    '/projects/' || v_project_id || '/applicants',
    'reproposed-owner:' || v_app.id || ':' || v_round
  );
  return v_app.id;
end;
$$;

revoke all on function public.repropose_application_amount(uuid, numeric) from PUBLIC, anon, authenticated;
grant execute on function public.repropose_application_amount(uuid, numeric) to authenticated;

-- 3. 합의 금액 거부 및 합의 포기 (다회차 협상 시 매 라운드 알림이 정상 전송되도록 보완)
create or replace function public.decline_contract_amount(p_application_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_project_id uuid;
  v_project public.projects%rowtype;
  v_app public.applications%rowtype;
  v_round text;
begin
  if (select auth.uid()) is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  if not public.ai_contract_member_is_active() then raise exception 'NOT_ACTIVE' using errcode = '42501'; end if;

  select project_id into v_project_id from public.applications where id = p_application_id and deleted_at is null;
  if v_project_id is null then raise exception 'APPLICATION_NOT_FOUND'; end if;

  select * into v_project from public.projects where id = v_project_id for update;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;

  select * into v_app from public.applications where id = p_application_id and deleted_at is null for update;
  if not found then raise exception 'APPLICATION_NOT_FOUND'; end if;

  if v_app.freelancer_id is distinct from (select auth.uid())
     or not exists (
       select 1 from public.profiles
       where id = (select auth.uid()) and role = 'freelancer' and deleted_at is null
     ) then
    raise exception 'NOT_THE_FREELANCER' using errcode = '42501';
  end if;

  if v_app.status = 'rejected' and v_app.reject_reason = 'negotiation_failed'
     and v_project.status = 'recruiting' then
    return v_app.id;
  end if;
  if exists (
    select 1 from public.contracts
    where application_id = v_app.id and deleted_at is null and status <> 'cancelled'
  ) then
    raise exception 'CONTRACT_ALREADY_CREATED';
  end if;
  if v_project.status is distinct from 'contract_pending' then raise exception 'PROJECT_NOT_IN_CONTRACT'; end if;
  if v_app.status is distinct from 'accepted' then raise exception 'APPLICATION_NOT_ACCEPTED'; end if;

  v_round := coalesce(extract(epoch from v_app.accepted_at)::bigint::text, extract(epoch from clock_timestamp())::bigint::text);

  update public.applications
     set status = 'rejected',
         reject_reason = 'negotiation_failed',
         updated_at = now()
   where id = v_app.id;

  update public.projects set status = 'recruiting' where id = v_project.id;

  perform public.create_notification(
    v_project.client_id,
    'amount_declined',
    '금액 합의가 이루어지지 않았습니다',
    '프로젝트가 다시 모집 중입니다. 새 합의 금액을 재제안하거나 다른 지원자를 받을 수 있습니다.',
    '/projects/' || v_project.id || '/applicants',
    'amount-declined:' || v_app.id || ':' || v_round
  );
  return v_app.id;
end;
$$;

create or replace function public.give_up_selection(p_application_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_app public.applications%rowtype;
  v_project public.projects%rowtype;
  v_project_id uuid;
  v_round text;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select project_id into v_project_id from public.applications where id = p_application_id and deleted_at is null;
  if v_project_id is null then raise exception 'APPLICATION_NOT_FOUND'; end if;
  select * into v_project from public.projects where id = v_project_id for update;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;
  select * into v_app from public.applications where id = p_application_id and deleted_at is null for update;
  if not found then raise exception 'APPLICATION_NOT_FOUND'; end if;
  if v_app.freelancer_id is distinct from auth.uid() then raise exception 'NOT_THE_FREELANCER' using errcode = '42501'; end if;
  if v_app.status = 'rejected' and v_app.reject_reason = 'negotiation_failed' and v_project.status = 'recruiting' then
    return v_app.id;
  end if;
  if v_project.status is distinct from 'contract_pending' or v_app.status is distinct from 'accepted' then
    raise exception 'APPLICATION_NOT_ACCEPTED';
  end if;
  if exists (
    select 1 from public.contracts
    where application_id = v_app.id and deleted_at is null and status = 'signed'
  ) then
    raise exception 'USE_CANCEL';
  end if;

  v_round := coalesce(extract(epoch from v_app.accepted_at)::bigint::text, extract(epoch from clock_timestamp())::bigint::text);

  update public.contracts
    set status = 'cancelled', deleted_at = now()
    where application_id = v_app.id and deleted_at is null and status in ('negotiating', 'signing');
  update public.applications
    set status = 'rejected', reject_reason = 'negotiation_failed', updated_at = now()
    where id = v_app.id;
  update public.projects set status = 'recruiting' where id = v_project.id;

  perform public.create_notification(
    v_project.client_id,
    'amount_declined',
    '선정된 프리랜서가 합의를 포기했습니다',
    '프로젝트가 다시 모집 중입니다. 새 합의 금액을 재제안하거나 다른 지원자를 받을 수 있습니다.',
    '/projects/' || v_project.id || '/applicants',
    'give-up:' || v_app.id || ':' || v_round
  );
  return v_app.id;
end;
$$;

-- 4. 미결제 체결 계약(signed, 결제 전) 해지
create or replace function public.terminate_unpaid_contract(p_contract_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_project_id uuid;
  v_project public.projects%rowtype;
  v_contract public.contracts%rowtype;
  v_actor uuid := auth.uid();
begin
  if v_actor is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;

  select project_id into v_project_id from public.contracts where id = p_contract_id and deleted_at is null;
  if v_project_id is null then raise exception 'CONTRACT_NOT_FOUND'; end if;

  select * into v_project from public.projects where id = v_project_id and deleted_at is null for update;
  if not found then raise exception 'PROJECT_NOT_FOUND'; end if;

  select * into v_contract from public.contracts where id = p_contract_id and deleted_at is null for update;
  if not found then raise exception 'CONTRACT_NOT_FOUND'; end if;

  if v_actor is distinct from v_contract.client_id and v_actor is distinct from v_contract.freelancer_id then
    raise exception 'NOT_CONTRACT_PARTY' using errcode = '42501';
  end if;

  if v_contract.status = 'cancelled' and v_project.status = 'cancelled' then
    return v_contract.id;
  end if;
  if v_project.status = 'completed' then raise exception 'DEAL_ALREADY_DONE'; end if;
  if v_contract.status is distinct from 'signed' then raise exception 'CONTRACT_NOT_SIGNED'; end if;

  if exists (
    select 1 from public.payments
    where contract_id = v_contract.id and deleted_at is null and status in ('paid', 'paid_out')
  ) then
    raise exception 'ALREADY_ESCROWED';
  end if;

  update public.payments
    set status = 'failed'
    where contract_id = v_contract.id and deleted_at is null and status = 'ready';

  update public.contracts
    set status = 'cancelled'
    where id = v_contract.id and status <> 'cancelled';

  update public.applications
    set status = 'rejected',
        reject_reason = case when status = 'accepted' then 'negotiation_failed' else 'closed' end,
        updated_at = now()
    where project_id = v_project.id and deleted_at is null and status in ('pending', 'accepted');

  update public.projects set status = 'cancelled' where id = v_project.id;

  perform public.create_notification(
    v_contract.freelancer_id,
    'deal_cancelled',
    '미결제 계약이 해지되었습니다',
    '에스크로 결제 이전 상태에서 체결된 계약이 해지되어 프로젝트가 취소 상태로 종료되었습니다.',
    '/contracts/' || v_contract.id::text,
    'unpaid-terminated:' || v_contract.id::text || ':freelancer'
  );
  perform public.create_notification(
    v_contract.client_id,
    'deal_cancelled',
    '미결제 계약이 해지되었습니다',
    '에스크로 결제 이전 상태에서 체결된 계약이 해지되어 프로젝트가 취소 상태로 종료되었습니다.',
    '/me/projects',
    'unpaid-terminated:' || v_contract.id::text || ':client'
  );
  return v_contract.id;
end;
$$;

revoke all on function public.terminate_unpaid_contract(uuid) from PUBLIC, anon, authenticated;
grant execute on function public.terminate_unpaid_contract(uuid) to authenticated;

-- 5. 에스크로 결제 환불 시 프로젝트·계약 종료(cancelled) 및 프리랜서 알림 연동
create or replace function public.request_refund(p_payment_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  v_contract_id uuid;
  v_project_id uuid;
  v_project public.projects%rowtype;
  v_contract public.contracts%rowtype;
  v_payment public.payments%rowtype;
begin
  if (select auth.uid()) is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;

  select contract_id into v_contract_id from public.payments where id = p_payment_id and deleted_at is null;
  if v_contract_id is null then raise exception 'PAYMENT_NOT_FOUND'; end if;

  select project_id into v_project_id from public.contracts where id = v_contract_id and deleted_at is null;
  if v_project_id is null then raise exception 'CONTRACT_NOT_FOUND'; end if;

  select * into v_project from public.projects where id = v_project_id and deleted_at is null for update;
  if not found then raise exception 'PROJECT_NOT_FOUND'; end if;

  select * into v_contract from public.contracts where id = v_contract_id and deleted_at is null for update;
  if not found then raise exception 'CONTRACT_NOT_FOUND'; end if;

  select * into v_payment from public.payments where id = p_payment_id and deleted_at is null for update;
  if not found then raise exception 'PAYMENT_NOT_FOUND'; end if;

  if v_contract.client_id is distinct from (select auth.uid()) then
    raise exception 'CLIENT_REQUIRED' using errcode = '42501';
  end if;

  if v_payment.status = 'refunded' and v_project.status = 'cancelled' then
    return;
  end if;
  if v_project.status = 'completed' or v_payment.status = 'paid_out' then
    raise exception 'DEAL_ALREADY_DONE';
  end if;
  if v_payment.status is distinct from 'paid' then
    raise exception 'ESCROW_REQUIRED';
  end if;

  update public.payments set status = 'refunded' where id = v_payment.id;

  update public.contract_extensions
    set status = 'declined', decided_at = now()
    where contract_id = v_contract.id and status = 'pending' and deleted_at is null;

  update public.contracts
    set status = 'cancelled'
    where id = v_contract.id and status <> 'cancelled';

  update public.applications
    set status = 'rejected',
        reject_reason = case when status = 'accepted' then 'negotiation_failed' else 'closed' end,
        updated_at = now()
    where project_id = v_project.id and deleted_at is null and status in ('pending', 'accepted');

  update public.projects set status = 'cancelled' where id = v_project.id;

  perform public.create_notification(
    v_contract.freelancer_id,
    'deal_cancelled',
    '에스크로 환불로 거래가 종료되었습니다',
    '의뢰인이 보관 중이던 결제 대금을 환불 처리하여 계약과 프로젝트가 취소 상태로 종료되었습니다.',
    '/contracts/' || v_contract.id::text,
    'refund-cancelled:' || v_payment.id::text
  );
  perform public.create_notification(
    v_contract.client_id,
    'deal_cancelled',
    '환불 및 거래 종료가 완료되었습니다',
    '결제는 환불 상태로 전환되었고 계약과 프로젝트가 취소 상태로 종료되었습니다.',
    '/payments/history',
    'refund-cancelled-owner:' || v_payment.id::text
  );
end;
$$;

revoke all on function public.request_refund(uuid) from PUBLIC, anon;
grant execute on function public.request_refund(uuid) to authenticated;

commit;
