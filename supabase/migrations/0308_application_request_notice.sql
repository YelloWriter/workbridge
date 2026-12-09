-- 4-3. 지원 요청 알림에 의뢰인 회사 이름, 프로젝트 이름, 요청 글 앞부분을 넣는다.
-- request_application 의 권한 검사와 저장은 0306 과 같다. 알림 문장만 바꾼다.
-- 상태값 이름은 바꾸지 않는다.

begin;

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
  v_company text;
  v_title text;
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

  select coalesce(nullif(btrim(company_name), ''), nullif(btrim(name), ''), '의뢰인')
    into v_company
  from public.profiles
  where id = auth.uid();
  if v_company is null then
    v_company := '의뢰인';
  end if;
  -- 알림 제목은 200자까지다. 회사 이름과 프로젝트 이름이 길면 끝만 자른다.
  v_title := left(v_company || ' · ' || v_project.title || ' 지원 요청', 200);

  perform public.create_notification(
    p_freelancer_id,
    'application_submitted',
    v_title,
    left(btrim(p_message), 80),
    '/projects/' || p_project_id::text || '/apply',
    'request:' || v_id::text
  );
  return v_id;
end;
$$;

revoke all on function public.request_application(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.request_application(uuid, uuid, text) to authenticated;

commit;
