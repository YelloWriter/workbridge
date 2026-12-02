-- 1번 담당. 비밀번호 찾기 뒤 탈퇴 계정 확인과 고객센터 문의 보관.
-- 테이블 이름은 docs/decisions/2026-12-02-account-support.md 에 이유를 적었다.
-- 이 파일 전체를 SQL Editor에 붙여 넣고 Run 한다. 이미 성공했으면 다시 실행하지 않는다.

-- ---------------------------------------------------------------------------
-- 본인 계정이 탈퇴 상태인지. deleted_at 칸은 브라우저 조회 목록에 없다.
-- ---------------------------------------------------------------------------

create or replace function public.profile_is_withdrawn()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (
      select deleted_at is not null
      from public.profiles
      where id = (select auth.uid())
    ),
    false
  );
$$;

revoke all on function public.profile_is_withdrawn() from public, anon;
grant execute on function public.profile_is_withdrawn() to authenticated;

-- ---------------------------------------------------------------------------
-- support_messages: 고객센터에 남긴 문의. 행은 지우지 않고 deleted_at 만 둔다.
-- 화면에서는 넣기만 하고, 목록은 대시보드에서 본다.
-- ---------------------------------------------------------------------------

create table public.support_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  name text not null,
  email text not null,
  body text not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint support_messages_name_len
    check (char_length(btrim(name)) between 1 and 40),
  constraint support_messages_email_len
    check (char_length(btrim(email)) between 3 and 200),
  constraint support_messages_body_len
    check (char_length(btrim(body)) between 1 and 2000)
);

comment on table public.support_messages is
  '고객센터 문의. 누구나 한 건을 넣을 수 있고, 브라우저에서는 목록을 읽지 않는다.';

alter table public.support_messages enable row level security;

revoke all on table public.support_messages from anon, authenticated;
grant insert (name, email, body, user_id) on table public.support_messages to anon, authenticated;
grant all on table public.support_messages to service_role;

create policy support_messages_insert
  on public.support_messages
  for insert
  to anon, authenticated
  with check (
    deleted_at is null
    and (user_id is null or user_id = (select auth.uid()))
  );
