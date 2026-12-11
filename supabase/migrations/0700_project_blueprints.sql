-- Track A (0700): AI 런칭 스튜디오 기획안(project_blueprints) 및 프로젝트 런칭 팩·2-빌더 릴레이 연결
begin;

create table if not exists public.project_blueprints (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id),
  idea_prompt text not null check (char_length(btrim(idea_prompt)) between 5 and 500),
  launch_pack text not null default 'custom'
    check (launch_pack in ('custom', 'landing_1w', 'web_mvp_3w', 'app_launch_4w')),
  title text not null check (char_length(btrim(title)) between 2 and 100),
  summary text not null check (char_length(btrim(summary)) between 10 and 2000),
  category text not null default '웹 개발',
  recommended_skills text[] not null default '{}',
  landing_draft jsonb not null,
  features jsonb not null,
  total_amount numeric(12,0) not null check (total_amount between 10000 and 999999999999),
  estimated_days integer not null check (estimated_days between 1 and 365),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists project_blueprints_author_idx
  on public.project_blueprints (author_id, created_at desc)
  where deleted_at is null;

alter table public.projects
  add column if not exists launch_pack text not null default 'custom'
    check (launch_pack in ('custom', 'landing_1w', 'web_mvp_3w', 'app_launch_4w')),
  add column if not exists pack_stage text not null default 'single'
    check (pack_stage in ('single', 'design', 'development')),
  add column if not exists blueprint_id uuid references public.project_blueprints(id);

create index if not exists projects_blueprint_idx
  on public.projects (blueprint_id)
  where blueprint_id is not null and deleted_at is null;

alter table public.project_blueprints enable row level security;

drop policy if exists project_blueprints_select on public.project_blueprints;
create policy project_blueprints_select on public.project_blueprints
  for select to anon, authenticated
  using (
    deleted_at is null
    and (
      author_id = (select auth.uid())
      or exists (
        select 1 from public.projects p
        where p.blueprint_id = project_blueprints.id and p.deleted_at is null
      )
    )
  );

drop policy if exists project_blueprints_insert on public.project_blueprints;
create policy project_blueprints_insert on public.project_blueprints
  for insert to authenticated
  with check (author_id = (select auth.uid()) and deleted_at is null);

drop policy if exists project_blueprints_update on public.project_blueprints;
create policy project_blueprints_update on public.project_blueprints
  for update to authenticated
  using (author_id = (select auth.uid()) and deleted_at is null)
  with check (author_id = (select auth.uid()));

revoke all on public.project_blueprints from public, anon, authenticated, service_role;
grant select on public.project_blueprints to anon;
grant select, insert, update on public.project_blueprints to authenticated;
grant select, insert, update, delete on public.project_blueprints to service_role;

commit;
