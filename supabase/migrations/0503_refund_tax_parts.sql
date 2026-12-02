-- 5번. 환불, 세금계산서 신청, 부분 정산 기록.
-- 0502 다음에 실행합니다. 이미 성공한 0500~0502는 다시 실행하지 않습니다.

begin;

create or replace function public.request_refund(p_payment_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_payment record;
  v_client uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  select * into v_payment from public.payments where id = p_payment_id and deleted_at is null for update;
  if not found then
    raise exception 'PAYMENT_NOT_FOUND';
  end if;
  select client_id into v_client from public.contracts where id = v_payment.contract_id and deleted_at is null;
  if v_client is distinct from (select auth.uid()) then
    raise exception 'CLIENT_REQUIRED';
  end if;
  if v_payment.status is distinct from 'paid' then
    raise exception 'ESCROW_REQUIRED';
  end if;
  update public.payments set status = 'refunded' where id = p_payment_id;
end;
$$;

revoke all on function public.request_refund(uuid) from public, anon;
grant execute on function public.request_refund(uuid) to authenticated;

create table public.tax_invoice_requests (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments (id),
  requester_id uuid not null references public.profiles (id),
  business_name text not null check (char_length(btrim(business_name)) between 1 and 80),
  email text not null check (position('@' in email) > 1 and char_length(email) <= 200),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.tax_invoice_requests enable row level security;

create policy tax_invoice_select_own on public.tax_invoice_requests
  for select to authenticated
  using (deleted_at is null and requester_id = (select auth.uid()));

grant select on public.tax_invoice_requests to authenticated;

create or replace function public.request_tax_invoice(
  p_payment_id uuid,
  p_business_name text,
  p_email text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  if not public.payment_contract_party((select contract_id from public.payments where id = p_payment_id and deleted_at is null)) then
    raise exception 'NOT_A_PARTY';
  end if;
  if p_business_name is null or char_length(btrim(p_business_name)) not between 1 and 80 then
    raise exception 'INVALID_BUSINESS_NAME';
  end if;
  if p_email is null or position('@' in p_email) < 2 then
    raise exception 'INVALID_EMAIL';
  end if;
  insert into public.tax_invoice_requests (payment_id, requester_id, business_name, email)
  values (p_payment_id, (select auth.uid()), btrim(p_business_name), btrim(p_email))
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.request_tax_invoice(uuid, text, text) from public, anon;
grant execute on function public.request_tax_invoice(uuid, text, text) to authenticated;

create table public.payment_parts (
  id uuid primary key default gen_random_uuid(),
  payment_id uuid not null references public.payments (id),
  amount bigint not null check (amount > 0),
  note text not null check (char_length(btrim(note)) between 1 and 200),
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

alter table public.payment_parts enable row level security;

create policy payment_parts_select on public.payment_parts
  for select to authenticated
  using (
    deleted_at is null
    and public.payment_contract_party((select contract_id from public.payments where id = payment_id))
  );

grant select on public.payment_parts to authenticated;

create or replace function public.add_payment_part(p_payment_id uuid, p_amount bigint, p_note text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_payment record;
  v_used bigint;
  v_id uuid;
begin
  if (select auth.uid()) is null then
    raise exception 'AUTH_REQUIRED';
  end if;
  select * into v_payment from public.payments where id = p_payment_id and deleted_at is null;
  if not found then
    raise exception 'PAYMENT_NOT_FOUND';
  end if;
  if not public.payment_contract_party(v_payment.contract_id) then
    raise exception 'NOT_A_PARTY';
  end if;
  if v_payment.status not in ('paid', 'paid_out') then
    raise exception 'ESCROW_REQUIRED';
  end if;
  if p_note is null or char_length(btrim(p_note)) not between 1 and 200 then
    raise exception 'INVALID_NOTE';
  end if;
  select coalesce(sum(amount), 0) into v_used
  from public.payment_parts
  where payment_id = p_payment_id and deleted_at is null;
  if p_amount is null or p_amount <= 0 or v_used + p_amount > v_payment.payout_amount then
    raise exception 'PART_EXCEEDS_PAYOUT';
  end if;
  insert into public.payment_parts (payment_id, amount, note)
  values (p_payment_id, p_amount, btrim(p_note))
  returning id into v_id;
  return v_id;
end;
$$;

revoke all on function public.add_payment_part(uuid, bigint, text) from public, anon;
grant execute on function public.add_payment_part(uuid, bigint, text) to authenticated;

commit;
