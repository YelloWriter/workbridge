-- 0740: Site promotional popups managed from /admin/popups and displayed on Home
begin;

create table if not exists public.site_popups (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 2 and 120),
  subtitle text,
  image_url text not null check (char_length(btrim(image_url)) between 1 and 500),
  link_url text default '/studio',
  cta_label text not null default '20% 할인 혜택 받고 시작하기',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists site_popups_active_idx
  on public.site_popups (is_active, created_at desc)
  where deleted_at is null;

alter table public.site_popups enable row level security;

drop policy if exists site_popups_public_read on public.site_popups;
create policy site_popups_public_read on public.site_popups
  for select to anon, authenticated
  using (is_active = true and deleted_at is null);

grant select on public.site_popups to anon, authenticated;

-- Seed first promotional popup: 1인 창업가를 위한 첫 번째 브릿지! 20% 할인 이벤트
insert into public.site_popups (
  id, title, subtitle, image_url, link_url, cta_label, is_active
) values (
  'f7400001-0000-4000-8000-000000000001',
  '1인 창업가를 위한 첫 번째 브릿지! 첫 런칭 팩 20% 할인',
  'AI 런칭 스튜디오로 무료 기획서를 만들고 첫 2-빌더 릴레이를 시작하면 런칭 팩 20% 특별 할인을 드려요.',
  '/images/popups/first-bridge-20off.png',
  '/studio',
  '20% 할인 받고 기획서 써보기',
  true
)
on conflict (id) do update
  set title = excluded.title,
      subtitle = excluded.subtitle,
      image_url = excluded.image_url,
      link_url = excluded.link_url,
      cta_label = excluded.cta_label,
      is_active = excluded.is_active,
      deleted_at = null;

commit;
