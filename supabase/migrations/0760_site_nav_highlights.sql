-- 0760: Top navigation menu highlight badges managed from /admin/nav-highlights
begin;

create table if not exists public.site_nav_highlights (
  menu_key text primary key check (menu_key in ('studio', 'projects', 'partners', 'builder_benefits', 'guide')),
  label text not null check (char_length(btrim(label)) between 1 and 40),
  is_highlighted boolean not null default false,
  badge_text text not null default '' check (char_length(badge_text) <= 30),
  theme text not null default 'coral' check (theme in ('coral', 'gold', 'forest')),
  sort_order integer not null default 0,
  updated_at timestamptz not null default now()
);

alter table public.site_nav_highlights enable row level security;

drop policy if exists site_nav_highlights_public_read on public.site_nav_highlights;
create policy site_nav_highlights_public_read on public.site_nav_highlights
  for select to anon, authenticated
  using (true);

grant select on public.site_nav_highlights to anon, authenticated;

insert into public.site_nav_highlights (menu_key, label, is_highlighted, badge_text, theme, sort_order)
values
  ('studio', 'AI 런칭 스튜디오', true, '첫 런칭 팩 20% 할인', 'coral', 1),
  ('projects', '프로젝트 찾기', false, '', 'coral', 2),
  ('partners', '빌더 찾기', false, '', 'coral', 3),
  ('builder_benefits', '빌더 혜택', true, '50% 페이백', 'gold', 4),
  ('guide', '이용 안내', false, '', 'forest', 5)
on conflict (menu_key) do nothing;

commit;
