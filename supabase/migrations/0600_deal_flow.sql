-- 거래 흐름 보완. 기존 상태값 이름은 바꾸지 않는다.
-- 1) 납품 요청 후 7일이 지나면 완료 승인
-- 2) 금액 합의 중에는 다른 지원을 거절하지 않음
-- 3) 대기 중 지원서 수정·철회
-- 4) 작업 기간 연장 요청과 승인
-- 5) 의뢰인의 거래 취소
begin;

alter table public.projects
  add column if not exists delivery_requested_at timestamptz;

create or replace function public.projects_guard_delivery_requested_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE'
     and new.delivery_requested_at is distinct from old.delivery_requested_at
     and current_user in ('authenticated', 'anon') then
    raise exception 'DELIVERY_TIMER_LOCKED: 자동 승인 시각은 납품 요청 기능만 기록합니다.'
      using errcode = '42501';
  end if;
  return new;
end;
$$;
drop trigger if exists projects_guard_delivery_requested_at on public.projects;
create trigger projects_guard_delivery_requested_at
  before update on public.projects
  for each row execute function public.projects_guard_delivery_requested_at();

update public.projects
  set delivery_requested_at = now()
  where status = 'delivered' and delivery_requested_at is null and deleted_at is null;

do $$
declare
  v_name text;
begin
  select con.conname into v_name
  from pg_constraint con
  where con.conrelid = 'public.notifications'::regclass
    and con.contype = 'c'
    and pg_get_constraintdef(con.oid) like '%application_submitted%';
  if v_name is not null then
    execute format('alter table public.notifications drop constraint %I', v_name);
  end if;
end $$;

alter table public.notifications
  add constraint notifications_type_check check (type in (
    'application_submitted', 'application_accepted', 'application_auto_rejected',
    'application_rejected', 'project_closed', 'amount_proposed', 'amount_agreed',
    'amount_declined', 'contract_signed', 'payment_completed', 'delivery_requested',
    'delivery_approved', 'review_requested', 'extension_requested', 'extension_decided',
    'deal_cancelled'
  ));

alter table public.applications drop constraint if exists applications_project_id_freelancer_id_key;
create unique index if not exists applications_one_live_per_freelancer
  on public.applications (project_id, freelancer_id)
  where deleted_at is null;

create table if not exists public.contract_extensions (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id),
  extra_days integer not null check (extra_days between 1 and 365),
  reason text not null check (char_length(btrim(reason)) between 1 and 500),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  deleted_at timestamptz
);
create unique index if not exists contract_extensions_one_pending
  on public.contract_extensions (contract_id)
  where status = 'pending' and deleted_at is null;
alter table public.contract_extensions enable row level security;
drop policy if exists contract_extensions_party_read on public.contract_extensions;
create policy contract_extensions_party_read on public.contract_extensions
  for select to authenticated
  using (
    deleted_at is null
    and exists (
      select 1 from public.contracts c
      where c.id = contract_id
        and c.deleted_at is null
        and (c.client_id = (select auth.uid()) or c.freelancer_id = (select auth.uid()))
    )
  );
revoke all on public.contract_extensions from anon, authenticated, service_role;
grant select on public.contract_extensions to authenticated;
grant select, insert, update on public.contract_extensions to service_role;

-- 한 명을 골라도 나머지 지원은 검토중으로 남긴다.
create or replace function public.accept_application(p_application_id uuid, p_agreed_amount numeric)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_project_id uuid; v_project public.projects%rowtype; v_app public.applications%rowtype;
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
  update public.applications set status = 'accepted', accepted_agreed_amount = p_agreed_amount,
    accepted_at = now(), updated_at = now() where id = v_app.id;
  update public.projects set status = 'contract_pending' where id = v_project_id;
  perform public.create_notification(v_app.freelancer_id, 'application_accepted', '금액 합의가 시작되었습니다',
    '의뢰인이 제안 금액을 확인했습니다. 계약 목록에서 동의하거나 포기할 수 있습니다.', '/contracts', 'accepted:' || v_app.id);
  perform public.create_notification(v_project.client_id, 'application_accepted', '금액 합의가 진행 중입니다',
    '다른 지원서는 그대로 두었습니다. 합의가 깨지면 그 목록에서 다시 고를 수 있습니다.',
    '/projects/' || v_project_id || '/applicants', 'accepted-owner:' || v_app.id);
  return v_app.id;
end;
$$;

create or replace function public.submit_application(
  p_project_id uuid, p_cover_letter text, p_proposed_amount numeric, p_proposed_days integer
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_project public.projects%rowtype; v_profile public.profiles%rowtype; v_id uuid;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_project from public.projects where id = p_project_id for update;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;
  select * into v_profile from public.profiles where id = auth.uid() for share;
  if not found or v_profile.deleted_at is not null or v_profile.role is distinct from 'freelancer'
    or v_project.client_id = auth.uid() then
    raise exception 'FREELANCER_REQUIRED' using errcode = '42501';
  end if;
  if nullif(btrim(v_profile.name), '') is null then
    raise exception 'PROFILE_INCOMPLETE';
  end if;
  if v_project.status <> 'recruiting' or v_project.recruit_start_at is null or v_project.recruit_end_at is null
    or v_project.recruit_start_at > now() or v_project.recruit_end_at <= now() then raise exception 'RECRUITMENT_CLOSED'; end if;
  if p_cover_letter is null or char_length(btrim(p_cover_letter)) not between 1 and 5000
    or p_proposed_amount is null or p_proposed_amount not between 1 and 999999999999
    or p_proposed_amount <> trunc(p_proposed_amount)
    or p_proposed_days is null or p_proposed_days not between 1 and 3650 then
    raise exception 'INVALID_INPUT' using errcode = '22023';
  end if;
  if exists(select 1 from public.applications
    where project_id = p_project_id and freelancer_id = auth.uid() and deleted_at is null) then
    raise exception 'ALREADY_APPLIED' using errcode = '23505';
  end if;
  insert into public.applications(project_id, freelancer_id, cover_letter, proposed_amount, proposed_days)
    values(p_project_id, auth.uid(), btrim(p_cover_letter), p_proposed_amount, p_proposed_days)
    returning id into v_id;
  perform public.create_notification(v_project.client_id, 'application_submitted', '새 지원서가 도착했습니다',
    '프로젝트 지원서를 확인해 주세요.', '/projects/' || p_project_id || '/applicants', 'submitted:' || v_id);
  return v_id;
end;
$$;

create or replace function public.update_my_application(
  p_application_id uuid, p_cover_letter text, p_proposed_amount numeric, p_proposed_days integer
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_app public.applications%rowtype; v_project public.projects%rowtype; v_project_id uuid;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select project_id into v_project_id from public.applications where id = p_application_id and deleted_at is null;
  if v_project_id is null then raise exception 'APPLICATION_NOT_FOUND'; end if;
  select * into v_project from public.projects where id = v_project_id for update;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;
  select * into v_app from public.applications where id = p_application_id and deleted_at is null for update;
  if not found then raise exception 'APPLICATION_NOT_FOUND'; end if;
  if v_app.freelancer_id is distinct from auth.uid() then raise exception 'FREELANCER_REQUIRED' using errcode = '42501'; end if;
  if v_app.status <> 'pending' or v_project.status <> 'recruiting' then raise exception 'APPLICATION_LOCKED'; end if;
  if p_cover_letter is null or char_length(btrim(p_cover_letter)) not between 1 and 5000
    or p_proposed_amount is null or p_proposed_amount not between 1 and 999999999999
    or p_proposed_amount <> trunc(p_proposed_amount)
    or p_proposed_days is null or p_proposed_days not between 1 and 3650 then
    raise exception 'INVALID_INPUT' using errcode = '22023';
  end if;
  update public.applications
    set cover_letter = btrim(p_cover_letter), proposed_amount = p_proposed_amount,
        proposed_days = p_proposed_days, updated_at = now()
    where id = v_app.id;
  perform public.create_notification(v_project.client_id, 'application_submitted', '지원서가 수정되었습니다',
    '지원자가 금액, 기간 또는 소개를 고쳤습니다.', '/projects/' || v_project.id || '/applicants',
    'edited:' || v_app.id || ':' || floor(extract(epoch from now()))::text);
  return v_app.id;
end;
$$;

create or replace function public.withdraw_my_application(p_application_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_app public.applications%rowtype; v_project public.projects%rowtype; v_project_id uuid;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select project_id into v_project_id from public.applications where id = p_application_id and deleted_at is null;
  if v_project_id is null then raise exception 'APPLICATION_NOT_FOUND'; end if;
  select * into v_project from public.projects where id = v_project_id for update;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;
  select * into v_app from public.applications where id = p_application_id and deleted_at is null for update;
  if not found then raise exception 'APPLICATION_NOT_FOUND'; end if;
  if v_app.freelancer_id is distinct from auth.uid() then raise exception 'FREELANCER_REQUIRED' using errcode = '42501'; end if;
  if v_app.status <> 'pending' or v_project.status <> 'recruiting' then raise exception 'APPLICATION_LOCKED'; end if;
  update public.applications set deleted_at = now(), updated_at = now() where id = v_app.id;
  perform public.create_notification(v_project.client_id, 'application_rejected', '지원자가 지원을 철회했습니다',
    '해당 지원서는 목록에서 빠집니다.', '/projects/' || v_project.id || '/applicants', 'withdrawn:' || v_app.id);
  return v_app.id;
end;
$$;

-- 선정된 프리랜서가 서명 전에 합의를 포기한다. 다른 지원은 검토중으로 남는다.
create or replace function public.give_up_selection(p_application_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_app public.applications%rowtype; v_project public.projects%rowtype; v_project_id uuid;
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
  update public.contracts set status = 'cancelled'
    where application_id = v_app.id and deleted_at is null and status in ('negotiating', 'signing');
  update public.applications
    set status = 'rejected', reject_reason = 'negotiation_failed', updated_at = now()
    where id = v_app.id;
  update public.projects set status = 'recruiting' where id = v_project.id;
  perform public.create_notification(v_project.client_id, 'amount_declined', '선정된 프리랜서가 합의를 포기했습니다',
    '다른 지원서는 그대로입니다. 지원자 목록에서 다시 고를 수 있습니다.',
    '/projects/' || v_project.id || '/applicants', 'give-up:' || v_app.id);
  return v_app.id;
end;
$$;

create or replace function public.request_delivery(p_contract_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_contract record; v_payment public.payments%rowtype;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_contract from public.contracts where id = p_contract_id for update;
  if not found or v_contract.deleted_at is not null then raise exception 'CONTRACT_NOT_FOUND'; end if;
  if v_contract.freelancer_id is distinct from auth.uid() then raise exception 'FREELANCER_REQUIRED' using errcode = '42501'; end if;
  select * into v_payment from public.payments
    where contract_id = p_contract_id and deleted_at is null and status = 'paid' for update;
  if not found then raise exception 'ESCROW_REQUIRED'; end if;
  update public.projects
    set status = 'delivered', delivery_requested_at = now()
    where id = v_contract.project_id and status = 'in_progress' and deleted_at is null;
  if not found then raise exception 'PROJECT_NOT_IN_PROGRESS'; end if;
  perform public.create_notification(v_contract.client_id, 'delivery_requested', '납품 확인을 요청했습니다',
    '7일 안에 완료 승인이 없으면 자동으로 승인되고 정산 금액이 확정됩니다.',
    '/payments/' || p_contract_id::text, 'delivery_requested:' || p_contract_id::text);
  return v_payment.id;
end;
$$;

create or replace function public.approve_due_deliveries()
returns integer language plpgsql security definer set search_path = '' as $$
declare v_row record; v_count integer := 0;
begin
  for v_row in
    select c.id as contract_id, c.client_id, c.freelancer_id, c.project_id, pay.id as payment_id
    from public.projects p
    join public.contracts c on c.project_id = p.id and c.deleted_at is null and c.status = 'signed'
    join public.payments pay on pay.contract_id = c.id and pay.deleted_at is null and pay.status = 'paid'
    where p.deleted_at is null and p.status = 'delivered'
      and p.delivery_requested_at is not null
      and p.delivery_requested_at <= now() - interval '7 days'
    for update of p, pay
  loop
    update public.projects set status = 'completed'
      where id = v_row.project_id and status = 'delivered' and deleted_at is null;
    if not found then continue; end if;
    update public.payments set status = 'paid_out', paid_out_at = now() where id = v_row.payment_id and status = 'paid';
    update public.contract_extensions set status = 'declined', decided_at = now()
      where contract_id = v_row.contract_id and status = 'pending' and deleted_at is null;
    perform public.create_notification(v_row.freelancer_id, 'delivery_approved', '완료가 자동 승인되었습니다',
      '납품 요청 후 7일이 지나 정산 금액이 확정되었습니다.', '/payments/history',
      'auto-delivery:' || v_row.payment_id::text);
    perform public.create_notification(v_row.client_id, 'review_requested', '리뷰를 남겨 주세요',
      '완료된 작업에 대해 프리랜서를 평가해 주세요.', '/reviews/new/' || v_row.contract_id::text,
      'review_requested:' || v_row.client_id::text || ':' || v_row.contract_id::text);
    perform public.create_notification(v_row.freelancer_id, 'review_requested', '리뷰를 남겨 주세요',
      '완료된 작업에 대해 의뢰인을 평가해 주세요.', '/reviews/new/' || v_row.contract_id::text,
      'review_requested:' || v_row.freelancer_id::text || ':' || v_row.contract_id::text);
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

create or replace function public.request_contract_extension(
  p_contract_id uuid, p_extra_days integer, p_reason text
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_contract public.contracts%rowtype; v_project public.projects%rowtype; v_id uuid;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  if p_extra_days is null or p_extra_days not between 1 and 365
    or p_reason is null or char_length(btrim(p_reason)) not between 1 and 500 then
    raise exception 'INVALID_INPUT' using errcode = '22023';
  end if;
  select * into v_contract from public.contracts where id = p_contract_id and deleted_at is null for update;
  if not found then raise exception 'CONTRACT_NOT_FOUND'; end if;
  if v_contract.freelancer_id is distinct from auth.uid() or v_contract.status <> 'signed' then
    raise exception 'FREELANCER_REQUIRED' using errcode = '42501';
  end if;
  select * into v_project from public.projects where id = v_contract.project_id and deleted_at is null;
  if not found or v_project.status <> 'in_progress' then raise exception 'PROJECT_NOT_IN_PROGRESS'; end if;
  if exists (select 1 from public.contract_extensions
    where contract_id = v_contract.id and status = 'pending' and deleted_at is null) then
    raise exception 'EXTENSION_PENDING';
  end if;
  insert into public.contract_extensions(contract_id, extra_days, reason)
    values (v_contract.id, p_extra_days, btrim(p_reason)) returning id into v_id;
  perform public.create_notification(v_contract.client_id, 'extension_requested', '작업 기간 연장 요청',
    p_extra_days::text || '일을 더 요청했습니다. 계약서에서 승인하거나 거절해 주세요.',
    '/contracts/' || v_contract.id::text, 'extension:' || v_id::text);
  return v_id;
end;
$$;

create or replace function public.decide_contract_extension(p_extension_id uuid, p_approve boolean)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_row public.contract_extensions%rowtype; v_contract public.contracts%rowtype; v_project public.projects%rowtype;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_row from public.contract_extensions where id = p_extension_id and deleted_at is null for update;
  if not found or v_row.status <> 'pending' then raise exception 'EXTENSION_NOT_PENDING'; end if;
  select * into v_contract from public.contracts where id = v_row.contract_id and deleted_at is null for update;
  if not found or v_contract.client_id is distinct from auth.uid() then
    raise exception 'CLIENT_REQUIRED' using errcode = '42501';
  end if;
  select * into v_project from public.projects where id = v_contract.project_id and deleted_at is null for update;
  if v_contract.status is distinct from 'signed' or v_project.status is distinct from 'in_progress' then
    update public.contract_extensions set status = 'declined', decided_at = now() where id = v_row.id;
    raise exception 'EXTENSION_CLOSED';
  end if;
  if p_approve then
    update public.contracts
      set end_date = coalesce(end_date, (now() at time zone 'Asia/Seoul')::date) + v_row.extra_days
      where id = v_contract.id;
    update public.contract_extensions set status = 'approved', decided_at = now() where id = v_row.id;
  else
    update public.contract_extensions set status = 'declined', decided_at = now() where id = v_row.id;
  end if;
  perform public.create_notification(v_contract.freelancer_id, 'extension_decided',
    case when p_approve then '작업 기간이 연장되었습니다' else '기간 연장 요청이 거절되었습니다' end,
    case when p_approve then v_row.extra_days::text || '일이 종료일에 더해졌습니다.' else '기존 종료일이 유지됩니다.' end,
    '/contracts/' || v_contract.id::text, 'extension-decided:' || v_row.id::text);
  return v_row.id;
end;
$$;

create or replace function public.cancel_deal(p_project_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_project public.projects%rowtype; v_person record;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_project from public.projects where id = p_project_id and deleted_at is null for update;
  if not found then raise exception 'PROJECT_NOT_FOUND'; end if;
  if v_project.client_id is distinct from auth.uid() then raise exception 'CLIENT_REQUIRED' using errcode = '42501'; end if;
  if v_project.status = 'cancelled' then return v_project.id; end if;
  if v_project.status in ('completed') then raise exception 'DEAL_ALREADY_DONE'; end if;
  if exists (
    select 1 from public.payments pay
    join public.contracts c on c.id = pay.contract_id
    where c.project_id = v_project.id and pay.deleted_at is null and pay.status = 'paid_out'
  ) then
    raise exception 'ALREADY_PAID_OUT';
  end if;
  update public.payments pay
    set status = case when pay.status = 'paid' then 'refunded' when pay.status = 'ready' then 'failed' else pay.status end
    from public.contracts c
    where pay.contract_id = c.id and c.project_id = v_project.id and pay.deleted_at is null
      and pay.status in ('paid', 'ready');
  update public.contract_extensions e
    set status = 'declined', decided_at = now()
    from public.contracts c
    where e.contract_id = c.id and c.project_id = v_project.id and e.status = 'pending' and e.deleted_at is null;
  update public.contracts set status = 'cancelled'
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
    perform public.create_notification(v_person.user_id, 'deal_cancelled', '거래가 취소되었습니다',
      '의뢰인이 이 프로젝트의 거래를 취소했습니다. 보관 중이던 대금은 정산하지 않습니다.',
      '/projects/' || v_project.id::text, 'deal-cancelled:' || v_project.id::text || ':' || v_person.user_id::text);
  end loop;
  perform public.create_notification(v_project.client_id, 'deal_cancelled', '거래를 취소했습니다',
    '프로젝트는 취소 상태가 되었습니다.', '/me/projects', 'deal-cancelled-owner:' || v_project.id::text);
  return v_project.id;
end;
$$;

create or replace function public.contracts_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_project public.projects%rowtype;
  v_app public.applications%rowtype;
begin
  if tg_op = 'UPDATE' then
    if new.id is distinct from old.id
       or new.project_id is distinct from old.project_id
       or new.application_id is distinct from old.application_id
       or new.client_id is distinct from old.client_id
       or new.freelancer_id is distinct from old.freelancer_id
       or new.created_at is distinct from old.created_at then
      raise exception 'CONTRACT_PARTIES_LOCKED: 계약 당사자와 연결은 바꿀 수 없습니다.'
        using errcode = '42501';
    end if;
    if old.client_signed_at is not null and new.client_signed_at is distinct from old.client_signed_at then
      raise exception 'SIGNATURE_LOCKED: 이미 한 서명은 바꿀 수 없습니다.' using errcode = '42501';
    end if;
    if old.freelancer_signed_at is not null and new.freelancer_signed_at is distinct from old.freelancer_signed_at then
      raise exception 'SIGNATURE_LOCKED: 이미 한 서명은 바꿀 수 없습니다.' using errcode = '42501';
    end if;
    if old.status in ('signing', 'signed')
       and (
         new.agreed_amount is distinct from old.agreed_amount
         or new.start_date is distinct from old.start_date
         or (new.end_date is distinct from old.end_date and old.status is distinct from 'signed')
       ) then
      raise exception 'CONTRACT_TERMS_LOCKED: 서명이 시작된 계약의 금액과 시작일은 바꿀 수 없습니다.'
        using errcode = '42501';
    end if;
    if new.status is distinct from old.status
       and not (
         (old.status = 'negotiating' and new.status in ('signing', 'cancelled'))
         or (old.status = 'signing' and new.status in ('signed', 'cancelled'))
         or (old.status = 'signed' and new.status = 'cancelled')
       ) then
      raise exception 'CONTRACT_STATUS_NOT_ALLOWED: 계약 상태 순서가 아닙니다.'
        using errcode = '42501';
    end if;
  end if;
  select * into v_project from public.projects where id = new.project_id;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;
  if new.client_id is distinct from v_project.client_id then
    raise exception 'CLIENT_MISMATCH: 계약의 의뢰인은 그 프로젝트의 의뢰인과 같아야 합니다.' using errcode = '42501';
  end if;
  select * into v_app from public.applications where id = new.application_id;
  if not found or v_app.deleted_at is not null then raise exception 'APPLICATION_NOT_FOUND'; end if;
  if v_app.project_id is distinct from new.project_id or v_app.freelancer_id is distinct from new.freelancer_id then
    raise exception 'APPLICATION_MISMATCH: 계약은 그 프로젝트에서 수락된 지원자와 연결되어야 합니다.' using errcode = '42501';
  end if;
  if tg_op = 'INSERT' then
    if v_project.status is distinct from 'contract_pending' then
      raise exception 'PROJECT_NOT_IN_CONTRACT: 계약 대기 중인 프로젝트에만 계약을 만듭니다.';
    end if;
    if v_app.status is distinct from 'accepted' then
      raise exception 'APPLICATION_NOT_ACCEPTED: 수락된 지원에만 계약을 만듭니다.';
    end if;
  end if;
  return new;
end;
$$;

create or replace function public.approve_delivery(p_contract_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_contract record; v_payment public.payments%rowtype;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_contract from public.contracts where id = p_contract_id for update;
  if not found or v_contract.deleted_at is not null then raise exception 'CONTRACT_NOT_FOUND'; end if;
  if v_contract.client_id is distinct from auth.uid() then raise exception 'CLIENT_REQUIRED' using errcode = '42501'; end if;
  if v_contract.status is distinct from 'signed' then raise exception 'CONTRACT_NOT_SIGNED'; end if;
  select * into v_payment from public.payments
    where contract_id = p_contract_id and deleted_at is null and status = 'paid' for update;
  if not found then raise exception 'ESCROW_REQUIRED'; end if;
  update public.projects set status = 'completed'
    where id = v_contract.project_id and status = 'delivered' and deleted_at is null;
  if not found then raise exception 'PROJECT_NOT_DELIVERED'; end if;
  update public.payments set status = 'paid_out', paid_out_at = now() where id = v_payment.id;
  update public.contract_extensions set status = 'declined', decided_at = now()
    where contract_id = p_contract_id and status = 'pending' and deleted_at is null;
  perform public.create_notification(v_contract.freelancer_id, 'delivery_approved', '완료가 승인되었습니다',
    '의뢰인이 작업을 확인했습니다. 정산 금액이 확정되었습니다.', '/payments/history', 'delivery_approved:' || v_payment.id::text);
  perform public.create_notification(v_contract.client_id, 'review_requested', '리뷰를 남겨 주세요',
    '완료된 작업에 대해 프리랜서를 평가해 주세요.', '/reviews/new/' || p_contract_id::text,
    'review_requested:' || v_contract.client_id::text || ':' || p_contract_id::text);
  perform public.create_notification(v_contract.freelancer_id, 'review_requested', '리뷰를 남겨 주세요',
    '완료된 작업에 대해 의뢰인을 평가해 주세요.', '/reviews/new/' || p_contract_id::text,
    'review_requested:' || v_contract.freelancer_id::text || ':' || p_contract_id::text);
  return v_payment.id;
end;
$$;

create or replace function public.create_review(
  p_contract_id uuid, p_rating integer, p_content text, p_tags text[]
) returns uuid language plpgsql security definer set search_path = '' as $$
declare v_contract record; v_project_status text; v_reviewee uuid; v_id uuid;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  if p_rating is null or p_rating not between 1 and 5 then raise exception 'INVALID_RATING'; end if;
  if p_content is null or char_length(btrim(p_content)) not between 1 and 1000 then raise exception 'INVALID_CONTENT'; end if;
  if p_tags is null then p_tags := '{}'; end if;
  if cardinality(p_tags) > 5 or not (p_tags <@ array['소통', '일정', '품질', '전문성', '재계약']::text[]) then
    raise exception 'INVALID_TAGS';
  end if;
  select * into v_contract from public.contracts where id = p_contract_id for share;
  if not found or v_contract.deleted_at is not null then raise exception 'CONTRACT_NOT_FOUND'; end if;
  if v_contract.status is distinct from 'signed' then raise exception 'CONTRACT_NOT_SIGNED'; end if;
  if auth.uid() is distinct from v_contract.client_id and auth.uid() is distinct from v_contract.freelancer_id then
    raise exception 'PARTY_REQUIRED' using errcode = '42501';
  end if;
  if auth.uid() = v_contract.client_id then v_reviewee := v_contract.freelancer_id; else v_reviewee := v_contract.client_id; end if;
  select status into v_project_status from public.projects where id = v_contract.project_id and deleted_at is null;
  if v_project_status is distinct from 'completed' then raise exception 'PROJECT_NOT_COMPLETED'; end if;
  if exists (select 1 from public.reviews r where r.contract_id = p_contract_id and r.reviewer_id = auth.uid() and r.deleted_at is null) then
    raise exception 'REVIEW_ALREADY_EXISTS';
  end if;
  insert into public.reviews (contract_id, reviewer_id, reviewee_id, rating, content, tags)
    values (p_contract_id, auth.uid(), v_reviewee, p_rating, btrim(p_content), p_tags)
    returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.update_my_application(uuid, text, numeric, integer) from PUBLIC, anon, authenticated;
revoke all on function public.withdraw_my_application(uuid) from PUBLIC, anon, authenticated;
revoke all on function public.give_up_selection(uuid) from PUBLIC, anon, authenticated;
revoke all on function public.approve_due_deliveries() from PUBLIC, anon, authenticated;
revoke all on function public.request_contract_extension(uuid, integer, text) from PUBLIC, anon, authenticated;
revoke all on function public.decide_contract_extension(uuid, boolean) from PUBLIC, anon, authenticated;
revoke all on function public.cancel_deal(uuid) from PUBLIC, anon, authenticated;

grant execute on function public.update_my_application(uuid, text, numeric, integer) to authenticated;
grant execute on function public.withdraw_my_application(uuid) to authenticated;
grant execute on function public.give_up_selection(uuid) to authenticated;
grant execute on function public.approve_due_deliveries() to authenticated, service_role;
grant execute on function public.request_contract_extension(uuid, integer, text) to authenticated;
grant execute on function public.decide_contract_extension(uuid, boolean) to authenticated;
grant execute on function public.cancel_deal(uuid) to authenticated;

commit;
