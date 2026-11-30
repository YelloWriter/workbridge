-- 3번. 의뢰인이 프리랜서에게 보내는 지원 요청.

create table public.application_requests (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id),
  client_id uuid not null references public.profiles (id),
  freelancer_id uuid not null references public.profiles (id),
  message text not null check (char_length(btrim(message)) between 1 and 500),
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  unique (project_id, freelancer_id)
);

alter table public.application_requests enable row level security;

create policy application_requests_parties_read on public.application_requests
  for select to authenticated
  using (
    deleted_at is null
    and (client_id = (select auth.uid()) or freelancer_id = (select auth.uid()))
  );

grant select on public.application_requests to authenticated;

create function public.request_application(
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
  if v_project.client_id is distinct from auth.uid() then
    raise exception 'OWNER_REQUIRED' using errcode = '42501';
  end if;
  if v_project.status is distinct from 'recruiting' then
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

revoke all on function public.request_application(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.request_application(uuid, uuid, text) to authenticated;
