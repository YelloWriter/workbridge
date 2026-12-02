-- 4번. 지원 수락 뒤 미팅과 계약서 도장 이미지.
-- 0403 다음에 실행합니다. 이미 성공한 0400~0403은 다시 실행하지 않습니다.

begin;

create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications (id),
  project_id uuid not null references public.projects (id),
  client_id uuid not null references public.profiles (id),
  freelancer_id uuid not null references public.profiles (id),
  status text not null default 'scheduled'
    check (status in ('scheduled', 'discussing', 'failed')),
  meet_at timestamptz,
  note text check (note is null or char_length(note) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint meetings_parties_differ check (client_id <> freelancer_id)
);

create index meetings_client_idx on public.meetings (client_id) where deleted_at is null;
create index meetings_freelancer_idx on public.meetings (freelancer_id) where deleted_at is null;

comment on table public.meetings is
  '지원 수락 뒤 서명 전 만남. scheduled 예정, discussing 논의 중, failed 계약 불발.';

alter table public.meetings enable row level security;

create policy meetings_select_parties on public.meetings
  for select to authenticated
  using (
    deleted_at is null
    and (client_id = (select auth.uid()) or freelancer_id = (select auth.uid()))
  );

create policy meetings_insert_parties on public.meetings
  for insert to authenticated
  with check (client_id = (select auth.uid()) or freelancer_id = (select auth.uid()));

create policy meetings_update_parties on public.meetings
  for update to authenticated
  using (client_id = (select auth.uid()) or freelancer_id = (select auth.uid()))
  with check (client_id = (select auth.uid()) or freelancer_id = (select auth.uid()));

grant select, insert, update on public.meetings to authenticated;

alter table public.contracts
  add column if not exists client_stamp_url text,
  add column if not exists freelancer_stamp_url text;

create or replace function public.set_contract_stamp(p_contract_id uuid, p_url text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_contract record;
begin
  if (select auth.uid()) is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if p_url is null or p_url !~ '^https://' or char_length(p_url) > 500 then
    raise exception 'INVALID_STAMP_URL';
  end if;
  select * into v_contract from public.contracts where id = p_contract_id and deleted_at is null;
  if not found then
    raise exception 'CONTRACT_NOT_FOUND';
  end if;
  if v_contract.client_id = (select auth.uid()) then
    update public.contracts set client_stamp_url = p_url where id = p_contract_id;
  elsif v_contract.freelancer_id = (select auth.uid()) then
    update public.contracts set freelancer_stamp_url = p_url where id = p_contract_id;
  else
    raise exception 'NOT_A_PARTY';
  end if;
end;
$$;

revoke all on function public.set_contract_stamp(uuid, text) from public, anon;
grant execute on function public.set_contract_stamp(uuid, text) to authenticated;

insert into storage.buckets (id, name, public)
values ('stamps', 'stamps', true)
on conflict (id) do nothing;

drop policy if exists stamps_read on storage.objects;
create policy stamps_read on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'stamps');

drop policy if exists stamps_write on storage.objects;
create policy stamps_write on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'stamps'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

drop policy if exists stamps_update on storage.objects;
create policy stamps_update on storage.objects
  for update to authenticated
  using (
    bucket_id = 'stamps'
    and (storage.foldername(name))[1] = (select auth.uid())::text
  );

commit;
