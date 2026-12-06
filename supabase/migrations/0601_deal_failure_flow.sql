-- 2.3 거래 실패 시나리오(지은): 자동 거절 복원 및 계약 체결 이전 단계 취소 제한
begin;

-- 1. 지원자 수락 시 나머지 검토중(pending) 지원자는 자동 거절(auto) 처리한다.
create or replace function public.accept_application(p_application_id uuid, p_agreed_amount numeric)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_project_id uuid;
  v_project public.projects%rowtype;
  v_app public.applications%rowtype;
  v_other record;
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
        accepted_at = now(), updated_at = now()
    where id = v_app.id;

  for v_other in
    update public.applications
      set status = 'rejected', reject_reason = 'auto', updated_at = now()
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
    'accepted:' || v_app.id
  );
  perform public.create_notification(
    v_project.client_id,
    'application_accepted',
    '지원자 선정이 완료되었습니다',
    '다른 미처리 지원서는 자동 거절되었습니다. 선정한 지원자와 금액 합의를 진행해 주세요.',
    '/projects/' || v_project_id || '/applicants',
    'accepted-owner:' || v_app.id
  );
  return v_app.id;
end;
$$;

-- 2. 프로젝트 취소는 계약 체결(signed) 이전 단계에서만 허용한다.
create or replace function public.cancel_deal(p_project_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_project public.projects%rowtype;
  v_person record;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_project from public.projects where id = p_project_id and deleted_at is null for update;
  if not found then raise exception 'PROJECT_NOT_FOUND'; end if;
  if v_project.client_id is distinct from auth.uid() then raise exception 'CLIENT_REQUIRED' using errcode = '42501'; end if;
  if v_project.status = 'cancelled' then return v_project.id; end if;
  if v_project.status = 'completed' then raise exception 'DEAL_ALREADY_DONE'; end if;
  if v_project.status not in ('scheduled', 'recruiting', 'closed', 'contract_pending') then
    raise exception 'CONTRACT_ALREADY_SIGNED';
  end if;
  if exists (
    select 1 from public.contracts
    where project_id = v_project.id and deleted_at is null and status = 'signed'
  ) then
    raise exception 'CONTRACT_ALREADY_SIGNED';
  end if;

  update public.contracts
    set status = 'cancelled'
    where project_id = v_project.id and deleted_at is null and status <> 'cancelled';

  update public.applications
    set status = 'rejected',
        reject_reason = case when status = 'accepted' then 'negotiation_failed' else 'closed' end,
        updated_at = now()
    where project_id = v_project.id and deleted_at is null and status in ('pending', 'accepted');

  update public.projects set status = 'cancelled' where id = v_project.id;

  for v_person in
    select distinct freelancer_id as user_id from public.applications
    where project_id = v_project.id and deleted_at is null
  loop
    perform public.create_notification(
      v_person.user_id,
      'deal_cancelled',
      '프로젝트가 취소되었습니다',
      '의뢰인이 계약 체결 전 프로젝트를 취소했습니다.',
      '/projects/' || v_project.id::text,
      'deal-cancelled:' || v_project.id::text || ':' || v_person.user_id::text
    );
  end loop;

  perform public.create_notification(
    v_project.client_id,
    'deal_cancelled',
    '프로젝트를 취소했습니다',
    '프로젝트는 취소 상태가 되었습니다.',
    '/me/projects',
    'deal-cancelled-owner:' || v_project.id::text
  );
  return v_project.id;
end;
$$;

commit;
