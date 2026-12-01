-- 3번. 아무도 사이트를 열지 않아도 마감 시각이 지난 모집을 닫습니다.
-- 신규 설치는 0306까지 연속 적용해야 합니다. 0306이 아래 current_user 기반
-- 권한 검사를 교체합니다. 실제 매분 DB 예약 등록은 0307에서 합니다.

create function public.close_due_projects()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_project uuid;
  v_count integer := 0;
begin
  for v_project in
    select id from public.projects
    where status = 'recruiting'
      and deleted_at is null
      and recruit_end_at is not null
      and recruit_end_at <= now()
  loop
    perform public.close_project_applications(v_project);
    v_count := v_count + 1;
  end loop;
  return v_count;
end;
$$;

revoke all on function public.close_due_projects() from public, anon, authenticated;
grant execute on function public.close_due_projects() to service_role;

create or replace function public.close_project_applications(p_project_id uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare v_project public.projects%rowtype; v_app record; v_count integer;
begin
  select * into v_project from public.projects where id = p_project_id for update;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;
  if auth.role() = 'service_role' or current_user in ('postgres', 'supabase_admin') then
    if v_project.recruit_end_at is null or v_project.recruit_end_at > now() then
      raise exception 'NOT_DUE';
    end if;
  elsif auth.uid() is null or v_project.client_id <> auth.uid() or not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'client' and deleted_at is null
  ) then
    raise exception 'OWNER_REQUIRED' using errcode = '42501';
  end if;
  if v_project.status = 'closed' then return 0; end if;
  if v_project.status <> 'recruiting' then raise exception 'INVALID_PROJECT_STATUS'; end if;
  update public.applications set status = 'rejected', reject_reason = 'closed', updated_at = now()
    where project_id = p_project_id and status = 'pending' and deleted_at is null;
  get diagnostics v_count = row_count;
  update public.projects set status = 'closed' where id = p_project_id;
  for v_app in select id, freelancer_id from public.applications
    where project_id = p_project_id and deleted_at is null
  loop
    perform public.create_notification(v_app.freelancer_id, 'project_closed', '프로젝트 모집이 마감되었습니다',
      '내 지원 현황에서 지원 결과를 확인해 주세요.', '/me/applications', 'closed:' || v_app.id);
  end loop;
  return v_count;
end;
$$;
