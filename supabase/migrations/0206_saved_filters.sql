-- 0206_saved_filters.sql  (담당: 2번, 이슈 #59)
-- 0100(profiles) 다음이면 언제든 실행할 수 있습니다.
--
-- 하는 일: 로그인한 사용자가 프로젝트 찾기 조건에 이름을 붙여 저장합니다.
--   query 에는 /projects 주소의 ? 뒤 글(예: category=웹+개발&skills=React)만 저장합니다.
--   본인 것만 보고, 만들고, 지울 수 있습니다. 삭제는 deleted_at 으로 하는 소프트 삭제이며 delete_saved_filter 함수로만 합니다. (TEAM.md)
--   한 사람당 살아 있는 저장 필터는 20개까지입니다.

create table if not exists public.saved_filters (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name        text not null check (char_length(btrim(name)) between 1 and 30),
  query       text not null check (char_length(query) <= 1000 and query !~ '^[?/]'),
  created_at  timestamptz not null default now(),
  deleted_at  timestamptz
);

create index if not exists saved_filters_user_idx on public.saved_filters (user_id, created_at desc) where deleted_at is null;
-- 같은 사람이 같은 이름을 두 번 저장하지 못하게 합니다. (지운 것은 빼고)
create unique index if not exists saved_filters_user_name_key on public.saved_filters (user_id, name) where deleted_at is null;

alter table public.saved_filters enable row level security;

drop policy if exists "saved_filters_select_own" on public.saved_filters;
create policy "saved_filters_select_own"
  on public.saved_filters for select to authenticated
  using (user_id = auth.uid() and deleted_at is null);

drop policy if exists "saved_filters_insert_own" on public.saved_filters;
create policy "saved_filters_insert_own"
  on public.saved_filters for insert to authenticated
  with check (user_id = auth.uid() and deleted_at is null);

-- 직접 수정은 열지 않습니다. 삭제는 아래 delete_saved_filter 함수로만 합니다.
-- (보이는 조건이 deleted_at is null 이라, 사용자 권한으로 deleted_at 을 채우면 보안 규칙에 걸리기 때문입니다.
--  0200 의 soft_delete_project 와 같은 방식입니다.)
drop policy if exists "saved_filters_update_own" on public.saved_filters;

create or replace function public.delete_saved_filter(p_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  update public.saved_filters
     set deleted_at = now()
   where id = p_id and user_id = auth.uid() and deleted_at is null;
  if not found then
    raise exception 'SAVED_FILTER_NOT_FOUND';
  end if;
end;
$$;

revoke all on function public.delete_saved_filter(uuid) from public, anon;
grant execute on function public.delete_saved_filter(uuid) to authenticated;

-- 20개 제한. 직접 요청으로도 넘지 못하게 DB 에서 막습니다.
create or replace function public.saved_filters_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if (select count(*) from public.saved_filters
       where user_id = new.user_id and deleted_at is null) >= 20 then
    raise exception 'SAVED_FILTER_LIMIT' using errcode = '23514';
  end if;
  return new;
end;
$$;

drop trigger if exists saved_filters_limit on public.saved_filters;
create trigger saved_filters_limit
  before insert on public.saved_filters
  for each row execute function public.saved_filters_limit();

grant select, insert on public.saved_filters to authenticated;
