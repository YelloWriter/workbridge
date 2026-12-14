-- 0750: Allow custom HTML content in site_popups managed from /admin/popups
begin;

alter table public.site_popups
  add column if not exists html_content text;

alter table public.site_popups
  alter column image_url drop not null;

alter table public.site_popups
  drop constraint if exists site_popups_image_url_check;

commit;
