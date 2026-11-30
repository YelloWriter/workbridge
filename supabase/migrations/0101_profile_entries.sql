-- 1번. 프리랜서 프로필의 학력, 자격, 수상, 작품 목록.

create table public.profile_entries (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  kind text not null check (kind in ('education', 'certificate', 'award', 'portfolio')),
  title text not null check (char_length(btrim(title)) between 1 and 80),
  detail text check (detail is null or char_length(detail) <= 300),
  year integer check (year is null or year between 1950 and 2100),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.profile_entries enable row level security;

create policy profile_entries_read on public.profile_entries
  for select to anon, authenticated
  using (deleted_at is null);

create policy profile_entries_insert_own on public.profile_entries
  for insert to authenticated
  with check (user_id = (select auth.uid()));

create policy profile_entries_update_own on public.profile_entries
  for update to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

grant select on public.profile_entries to anon, authenticated;
grant insert, update on public.profile_entries to authenticated;
