-- Member 3: apply after 0304/0305. Do not authorize with current_user in a SECURITY DEFINER function.
begin;
create schema applications_private;
revoke all on schema applications_private from public, anon, authenticated, service_role;
create or replace function applications_private.close_project(p_project_id uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare v_project public.projects%rowtype; v_app record; v_count integer;
begin
  select * into v_project from public.projects where id = p_project_id for update;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;
  if v_project.status = 'closed' then return 0; end if;
  if v_project.status <> 'recruiting' then raise exception 'INVALID_PROJECT_STATUS'; end if;
  update public.applications set status = 'rejected', reject_reason = 'closed', updated_at = now()
    where project_id = p_project_id and status = 'pending' and deleted_at is null;
  get diagnostics v_count = row_count;
  update public.projects set status = 'closed' where id = p_project_id;
  -- Notify everyone who applied, retaining previously decided rejection reasons.
  for v_app in select id, freelancer_id from public.applications
    where project_id = p_project_id and deleted_at is null
  loop
    perform public.create_notification(v_app.freelancer_id, 'project_closed', '프로젝트 모집이 마감되었습니다',
      '내 지원 현황에서 지원 결과를 확인해 주세요.', '/me/applications', 'closed:' || v_app.id);
  end loop;
  return v_count;
end;
$$;
revoke all on function applications_private.close_project(uuid) from public, anon, authenticated, service_role;

create or replace function public.close_project_applications(p_project_id uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare v_project public.projects%rowtype;
begin
  select * into v_project from public.projects where id = p_project_id for update;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;
  if auth.role() = 'service_role' then
    if v_project.recruit_end_at is null or v_project.recruit_end_at > now() then
      raise exception 'NOT_DUE';
    end if;
  elsif auth.uid() is null or v_project.client_id is distinct from auth.uid() or not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'client' and deleted_at is null
  ) then raise exception 'OWNER_REQUIRED' using errcode = '42501'; end if;
  return applications_private.close_project(p_project_id);
end;
$$;

create or replace function public.close_due_projects()
returns integer language plpgsql security definer set search_path = '' as $$
declare v_project uuid; v_count integer := 0;
begin
  -- Only service_role and the database owner can execute this entry point.
  -- Lock matching projects before processing; concurrent selection/cron skips safely.
  for v_project in
    select id from public.projects
    where status = 'recruiting' and deleted_at is null
      and recruit_end_at is not null and recruit_end_at <= now()
    order by recruit_end_at, id limit 500 for update skip locked
  loop
    perform applications_private.close_project(v_project);
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;
revoke all on function public.close_due_projects() from public, anon, authenticated;
grant execute on function public.close_due_projects() to service_role;
create or replace function public.request_application(
  p_project_id uuid,
  p_freelancer_id uuid,
  p_message text
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project public.projects%rowtype;
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED' using errcode = '42501';
  end if;
  if p_message is null or char_length(btrim(p_message)) not between 1 and 500 then
    raise exception 'INVALID_INPUT' using errcode = '22023';
  end if;
  select * into v_project from public.projects where id = p_project_id for update;
  if not found or v_project.deleted_at is not null then
    raise exception 'PROJECT_NOT_FOUND';
  end if;
  if v_project.client_id is distinct from auth.uid() or not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'client' and deleted_at is null
  ) then
    raise exception 'OWNER_REQUIRED' using errcode = '42501';
  end if;
  if v_project.status is distinct from 'recruiting'
    or v_project.recruit_start_at is null or v_project.recruit_end_at is null
    or v_project.recruit_start_at > now() or v_project.recruit_end_at <= now() then
    raise exception 'RECRUITMENT_CLOSED';
  end if;
  if not exists (
    select 1 from public.profiles
    where id = p_freelancer_id and role = 'freelancer' and deleted_at is null
  ) then
    raise exception 'FREELANCER_REQUIRED' using errcode = '42501';
  end if;
  insert into public.application_requests (project_id, client_id, freelancer_id, message)
  values (p_project_id, auth.uid(), p_freelancer_id, btrim(p_message))
  on conflict (project_id, freelancer_id) do update
    set message = excluded.message, deleted_at = null
  returning id into v_id;
  perform public.create_notification(
    p_freelancer_id,
    'application_submitted',
    '지원 요청이 도착했습니다',
    '의뢰인이 이 프로젝트에 지원해 달라고 요청했습니다.',
    '/projects/' || p_project_id::text || '/apply',
    'request:' || v_id::text
  );
  return v_id;
end;
$$;


create function public.application_request_is_open(p_project_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists(select 1 from public.projects where id = p_project_id and deleted_at is null
    and status = 'recruiting' and recruit_start_at <= now() and recruit_end_at > now());
$$;
revoke all on function public.application_request_is_open(uuid) from public, anon, authenticated;
grant execute on function public.application_request_is_open(uuid) to authenticated;

alter policy application_requests_parties_read on public.application_requests
using (deleted_at is null and public.application_member_is_active()
  and (client_id = (select auth.uid()) or freelancer_id = (select auth.uid()))
  and public.application_request_is_open(project_id));
revoke all on public.application_requests from anon, authenticated;
grant select on public.application_requests to authenticated;
create index application_requests_recipient_created on public.application_requests(freelancer_id, created_at desc)
  where deleted_at is null;

commit;
