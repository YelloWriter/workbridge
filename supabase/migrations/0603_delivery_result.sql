-- 5-1, 5-2. 작업 완료 보고 때 결과물 링크와 메모를 저장한다.
-- 링크와 메모는 projects 에 넣지 않는다. 삭제되지 않은 프로젝트는 누구나 읽을 수 있어 새면 밖으로 샌다.
-- 별도 표 delivery_results 에만 두고, 그 계약의 의뢰인과 그 계약의 프리랜서만 읽는다.
-- 쓰기는 request_delivery 함수만 한다. 그 함수는 그 계약의 프리랜서만 호출할 수 있다.
-- 상태값 이름은 바꾸지 않는다. delivered 는 그대로다.
-- 알림 제목만 "작업 완료가 보고되었습니다"로 바꾼다. 링크 주소 자체는 알림에 넣지 않는다.

begin;

create table public.delivery_results (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts (id),
  project_id uuid not null references public.projects (id),
  client_id uuid not null references public.profiles (id),
  freelancer_id uuid not null references public.profiles (id),
  result_link text not null,
  result_memo text not null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz,
  constraint delivery_results_link_check check (
    char_length(result_link) between 1 and 500
    and result_link ~* '^https?://\S+$'
  ),
  constraint delivery_results_memo_check check (
    char_length(result_memo) between 1 and 1000
  )
);

-- 한 계약에 살아 있는 결과물은 하나다. 지운 행(deleted_at)은 다시 남길 수 있다.
create unique index delivery_results_one_active_contract
  on public.delivery_results (contract_id)
  where deleted_at is null;

alter table public.delivery_results enable row level security;

-- 표 주인은 RLS 를 넘어서 함수가 넣을 수 있다. FORCE 는 켜지 않는다.
-- 켜면 주인으로 도는 request_delivery 의 insert 도 막힌다.
-- 로그인 사용자에게는 insert/update/delete 권한과 정책을 주지 않는다.

-- 읽기만 허용한다. insert/update/delete 정책은 없다.
-- 지운 결과물, 지운 계약, 지운 프로젝트는 보이지 않는다.
-- 볼 수 있는 사람은 그 프로젝트의 의뢰인, 또는 그 계약에 적힌 프리랜서뿐이다.
-- 계약 표의 조회 규칙도 당사자만 통과하므로, 다른 회원은 이 조건을 만족할 행을 찾지 못한다.
create policy delivery_results_parties_read
  on public.delivery_results
  for select
  to authenticated
  using (
    deleted_at is null
    and exists (
      select 1
      from public.contracts c
      join public.projects p on p.id = c.project_id
      where c.id = delivery_results.contract_id
        and c.project_id = delivery_results.project_id
        and p.id = delivery_results.project_id
        and c.deleted_at is null
        and p.deleted_at is null
        and p.client_id = c.client_id
        and (
          p.client_id = (select auth.uid())
          or c.freelancer_id = (select auth.uid())
        )
    )
  );

-- 로그인 사용자에게는 조회만 준다. 넣기·고치기·지우기는 권한 자체가 없다.
-- anon 과 service_role 에게도 조회를 주지 않는다. 서버 키로 목록을 훑지 못한다.
-- 넣는 일은 표 주인으로 실행되는 request_delivery 만 한다.
revoke all on table public.delivery_results from public, anon, authenticated, service_role;
grant select on table public.delivery_results to authenticated;

create or replace function public.request_delivery(
  p_contract_id uuid,
  p_result_link text,
  p_result_memo text
) returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_contract public.contracts%rowtype;
  v_payment public.payments%rowtype;
  v_link text := btrim(p_result_link);
  v_memo text := btrim(p_result_memo);
begin
  if auth.uid() is null then
    raise exception 'AUTH_REQUIRED' using errcode = '42501';
  end if;
  if v_link is null or v_link !~* '^https?://\S+$' or char_length(v_link) > 500
     or v_memo is null or char_length(v_memo) not between 1 and 1000 then
    raise exception 'INVALID_INPUT' using errcode = '22023';
  end if;

  select * into v_contract from public.contracts where id = p_contract_id for update;
  if not found or v_contract.deleted_at is not null then
    raise exception 'CONTRACT_NOT_FOUND';
  end if;
  -- 이 계약의 프리랜서만 결과물을 남긴다. 의뢰인, 다른 프리랜서, 비로그인은 거절한다.
  if v_contract.freelancer_id is distinct from auth.uid() then
    raise exception 'FREELANCER_REQUIRED' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'freelancer' and deleted_at is null
  ) then
    raise exception 'FREELANCER_REQUIRED' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.projects
    where id = v_contract.project_id
      and client_id = v_contract.client_id
      and deleted_at is null
  ) then
    raise exception 'PROJECT_NOT_FOUND';
  end if;

  select * into v_payment from public.payments
    where contract_id = p_contract_id and deleted_at is null and status = 'paid'
    for update;
  if not found then
    raise exception 'ESCROW_REQUIRED';
  end if;

  update public.projects
    set status = 'delivered',
        delivery_requested_at = now()
    where id = v_contract.project_id
      and status = 'in_progress'
      and deleted_at is null;
  if not found then
    raise exception 'PROJECT_NOT_IN_PROGRESS';
  end if;

  insert into public.delivery_results (
    contract_id, project_id, client_id, freelancer_id, result_link, result_memo
  ) values (
    v_contract.id, v_contract.project_id, v_contract.client_id, v_contract.freelancer_id,
    v_link, v_memo
  )
  on conflict (contract_id) where deleted_at is null
  do update set
    project_id = excluded.project_id,
    client_id = excluded.client_id,
    freelancer_id = excluded.freelancer_id,
    result_link = excluded.result_link,
    result_memo = excluded.result_memo;

  perform public.create_notification(
    v_contract.client_id,
    'delivery_requested',
    '작업 완료가 보고되었습니다',
    '결과물 링크와 메모를 결제 화면에서 확인한 뒤 완료 승인을 해 주세요. 7일 안에 완료 승인이 없으면 자동으로 승인되고 정산 금액이 확정됩니다. ' || left(v_memo, 80),
    '/payments/' || p_contract_id::text,
    'delivery_requested:' || p_contract_id::text
  );
  return v_payment.id;
end;
$$;

revoke all on function public.request_delivery(uuid, text, text) from public, anon, authenticated;
grant execute on function public.request_delivery(uuid, text, text) to authenticated;

-- 링크 없이 상태만 바꾸던 예전 함수는 지운다. 남기면 결과물을 건너뛸 수 있다.
drop function if exists public.request_delivery(uuid);

commit;
