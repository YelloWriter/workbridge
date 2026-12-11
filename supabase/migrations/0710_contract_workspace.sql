-- Track B (0710): 체크포인트 보드(보고·확인), AI 런칭 체크리스트, 2-빌더 디자인→개발 핸드오프, 최종 작업물(7일/30일 만료 정책)
begin;

alter table public.projects
  add column if not exists completed_at timestamptz;

alter table public.notifications drop constraint if exists notifications_type_check;
alter table public.notifications
  add constraint notifications_type_check check (type in (
    'application_submitted', 'application_accepted', 'application_auto_rejected',
    'application_rejected', 'project_closed', 'amount_proposed', 'amount_agreed',
    'amount_declined', 'contract_signed', 'payment_completed', 'delivery_requested',
    'delivery_approved', 'review_requested', 'extension_requested', 'extension_decided',
    'deal_cancelled',
    'report_submitted', 'report_confirmed', 'deliverable_uploaded',
    'design_handed_off', 'retention_expiring'
  ));

-- 1. 진행 보고 · 창업가 확인 타임라인
create table if not exists public.contract_reports (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id),
  author_id uuid not null references public.profiles(id),
  title text not null check (char_length(btrim(title)) between 2 and 100),
  summary text not null check (char_length(btrim(summary)) between 10 and 3000),
  decision_prompt text check (decision_prompt is null or char_length(decision_prompt) <= 1000),
  attachment_paths text[] not null default '{}' check (coalesce(cardinality(attachment_paths), 0) <= 3),
  status text not null default 'pending_confirm'
    check (status in ('pending_confirm', 'confirmed', 'revision_requested')),
  client_feedback text check (client_feedback is null or char_length(client_feedback) <= 1000),
  confirmed_at timestamptz,
  media_expired_at timestamptz,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists contract_reports_contract_idx
  on public.contract_reports (contract_id, created_at desc)
  where deleted_at is null;

alter table public.contract_reports enable row level security;

drop policy if exists contract_reports_party_select on public.contract_reports;
create policy contract_reports_party_select on public.contract_reports
  for select to authenticated
  using (
    deleted_at is null
    and exists (
      select 1 from public.contracts c
      where c.id = contract_reports.contract_id
        and c.deleted_at is null
        and (c.client_id = (select auth.uid()) or c.freelancer_id = (select auth.uid()))
    )
  );

revoke all on public.contract_reports from public, anon, authenticated, service_role;
grant select on public.contract_reports to authenticated;
grant select, insert, update, delete on public.contract_reports to service_role;

-- 2. AI 런칭 체크리스트
create table if not exists public.contract_checklists (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id),
  label text not null check (char_length(btrim(label)) between 2 and 200),
  category text not null default 'launch' check (category in ('feature', 'launch', 'handover')),
  freelancer_checked_at timestamptz,
  client_checked_at timestamptz,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists contract_checklists_contract_idx
  on public.contract_checklists (contract_id, sort_order, created_at);

alter table public.contract_checklists enable row level security;

drop policy if exists contract_checklists_party_select on public.contract_checklists;
create policy contract_checklists_party_select on public.contract_checklists
  for select to authenticated
  using (
    exists (
      select 1 from public.contracts c
      where c.id = contract_checklists.contract_id
        and c.deleted_at is null
        and (c.client_id = (select auth.uid()) or c.freelancer_id = (select auth.uid()))
    )
  );

revoke all on public.contract_checklists from public, anon, authenticated, service_role;
grant select on public.contract_checklists to authenticated;
grant select, insert, update, delete on public.contract_checklists to service_role;

-- 3. 최종 작업물 보관함 (30일 만료)
create table if not exists public.contract_deliverables (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.contracts(id),
  uploader_id uuid not null references public.profiles(id),
  file_name text not null check (char_length(btrim(file_name)) between 1 and 200),
  storage_path text not null,
  byte_size bigint not null check (byte_size between 1 and 104857600),
  note text check (note is null or char_length(note) <= 1000),
  handoff_url text check (handoff_url is null or char_length(handoff_url) <= 1000),
  expired_at timestamptz,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);

create index if not exists contract_deliverables_contract_idx
  on public.contract_deliverables (contract_id, created_at desc)
  where deleted_at is null;

alter table public.contract_deliverables enable row level security;

drop policy if exists contract_deliverables_party_select on public.contract_deliverables;
create policy contract_deliverables_party_select on public.contract_deliverables
  for select to authenticated
  using (
    deleted_at is null
    and exists (
      select 1 from public.contracts c
      where c.id = contract_deliverables.contract_id
        and c.deleted_at is null
        and (c.client_id = (select auth.uid()) or c.freelancer_id = (select auth.uid()))
    )
  );

revoke all on public.contract_deliverables from public, anon, authenticated, service_role;
grant select on public.contract_deliverables to authenticated;
grant select, insert, update, delete on public.contract_deliverables to service_role;

-- 4. 2-빌더 릴레이 디자인 → 개발 핸드오프 기록
create table if not exists public.design_handoffs (
  id uuid primary key default gen_random_uuid(),
  blueprint_id uuid not null references public.project_blueprints(id),
  design_contract_id uuid not null references public.contracts(id),
  dev_project_id uuid references public.projects(id),
  handoff_url text not null check (char_length(btrim(handoff_url)) between 4 and 1000),
  handoff_note text check (handoff_note is null or char_length(handoff_note) <= 2000),
  handed_off_by uuid not null references public.profiles(id),
  created_at timestamptz not null default now()
);

create index if not exists design_handoffs_blueprint_idx
  on public.design_handoffs (blueprint_id, created_at desc);

alter table public.design_handoffs enable row level security;

drop policy if exists design_handoffs_party_select on public.design_handoffs;
create policy design_handoffs_party_select on public.design_handoffs
  for select to authenticated
  using (
    handed_off_by = (select auth.uid())
    or exists (
      select 1 from public.contracts c
      join public.projects p on p.id = c.project_id
      where p.blueprint_id = design_handoffs.blueprint_id
        and c.deleted_at is null
        and (c.client_id = (select auth.uid()) or c.freelancer_id = (select auth.uid()))
    )
  );

revoke all on public.design_handoffs from public, anon, authenticated, service_role;
grant select on public.design_handoffs to authenticated;
grant select, insert, update, delete on public.design_handoffs to service_role;

-- 5. Storage 버킷 생성 (Private)
insert into storage.buckets (id, name, public, file_size_limit)
values
  ('work-reports', 'work-reports', false, 5242880),
  ('work-deliverables', 'work-deliverables', false, 104857600)
on conflict (id) do nothing;

drop policy if exists work_reports_party_read on storage.objects;
create policy work_reports_party_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'work-reports'
    and exists (
      select 1 from public.contracts c
      where c.id::text = (storage.foldername(name))[1]
        and c.deleted_at is null
        and (c.client_id = (select auth.uid()) or c.freelancer_id = (select auth.uid()))
    )
  );

drop policy if exists work_reports_freelancer_upload on storage.objects;
create policy work_reports_freelancer_upload on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'work-reports'
    and exists (
      select 1 from public.contracts c
      where c.id::text = (storage.foldername(name))[1]
        and c.deleted_at is null
        and c.freelancer_id = (select auth.uid())
    )
  );

drop policy if exists work_deliverables_party_read on storage.objects;
create policy work_deliverables_party_read on storage.objects
  for select to authenticated
  using (
    bucket_id = 'work-deliverables'
    and exists (
      select 1 from public.contracts c
      where c.id::text = (storage.foldername(name))[1]
        and c.deleted_at is null
        and (c.client_id = (select auth.uid()) or c.freelancer_id = (select auth.uid()))
    )
  );

drop policy if exists work_deliverables_freelancer_upload on storage.objects;
create policy work_deliverables_freelancer_upload on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'work-deliverables'
    and exists (
      select 1 from public.contracts c
      where c.id::text = (storage.foldername(name))[1]
        and c.deleted_at is null
        and c.freelancer_id = (select auth.uid())
    )
  );

-- 6. RPC 함수들
create or replace function public.submit_contract_report(
  p_contract_id uuid,
  p_title text,
  p_summary text,
  p_decision_prompt text default null,
  p_attachment_paths text[] default '{}'
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_contract public.contracts%rowtype;
  v_project public.projects%rowtype;
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_contract from public.contracts where id = p_contract_id and deleted_at is null;
  if not found then raise exception 'CONTRACT_NOT_FOUND'; end if;
  if v_contract.freelancer_id is distinct from auth.uid() then raise exception 'FREELANCER_REQUIRED' using errcode = '42501'; end if;
  select * into v_project from public.projects where id = v_contract.project_id and deleted_at is null;
  if not found or v_project.status not in ('in_progress', 'delivered') then
    raise exception 'PROJECT_NOT_ACTIVE';
  end if;
  if p_title is null or char_length(btrim(p_title)) not between 2 and 100
     or p_summary is null or char_length(btrim(p_summary)) not between 10 and 3000
     or coalesce(cardinality(p_attachment_paths), 0) > 3 then
    raise exception 'INVALID_INPUT' using errcode = '22023';
  end if;

  insert into public.contract_reports (contract_id, author_id, title, summary, decision_prompt, attachment_paths)
  values (
    v_contract.id,
    auth.uid(),
    btrim(p_title),
    btrim(p_summary),
    nullif(btrim(coalesce(p_decision_prompt, '')), ''),
    coalesce(p_attachment_paths, '{}')
  )
  returning id into v_id;

  perform public.create_notification(
    v_contract.client_id,
    'report_submitted',
    '새 진행 보고가 올라왔어요',
    '빌더가 체크포인트 보고를 올렸어요. 확인하고 다음 방향을 확정해 주세요.',
    '/contracts/' || v_contract.id::text || '/workspace',
    'report-submitted:' || v_id::text
  );
  return v_id;
end;
$$;

create or replace function public.decide_contract_report(
  p_report_id uuid,
  p_confirm boolean,
  p_feedback text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_report public.contract_reports%rowtype;
  v_contract public.contracts%rowtype;
  v_status text;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_report from public.contract_reports where id = p_report_id and deleted_at is null for update;
  if not found then raise exception 'REPORT_NOT_FOUND'; end if;
  select * into v_contract from public.contracts where id = v_report.contract_id and deleted_at is null;
  if not found then raise exception 'CONTRACT_NOT_FOUND'; end if;
  if v_contract.client_id is distinct from auth.uid() then raise exception 'CLIENT_REQUIRED' using errcode = '42501'; end if;
  if v_report.status <> 'pending_confirm' then raise exception 'REPORT_ALREADY_DECIDED'; end if;

  v_status := case when p_confirm then 'confirmed' else 'revision_requested' end;
  update public.contract_reports
    set status = v_status,
        client_feedback = nullif(btrim(coalesce(p_feedback, '')), ''),
        confirmed_at = case when p_confirm then now() else null end
    where id = v_report.id;

  perform public.create_notification(
    v_contract.freelancer_id,
    'report_confirmed',
    case when p_confirm then '창업가가 진행 방향을 확정했어요' else '창업가가 보완 요청을 남겼어요' end,
    case when p_confirm then '확정된 방향으로 다음 단계 작업을 이어가 주세요.' else '체크포인트 보드에서 창업가의 피드백을 확인해 주세요.' end,
    '/contracts/' || v_contract.id::text || '/workspace',
    'report-decided:' || v_report.id::text
  );
  return v_report.id;
end;
$$;

create or replace function public.seed_contract_checklists(p_contract_id uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  v_contract public.contracts%rowtype;
  v_project public.projects%rowtype;
  v_bp public.project_blueprints%rowtype;
  v_feat jsonb;
  v_order integer := 1;
  v_inserted integer := 0;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_contract from public.contracts where id = p_contract_id and deleted_at is null;
  if not found then raise exception 'CONTRACT_NOT_FOUND'; end if;
  if auth.uid() is distinct from v_contract.client_id and auth.uid() is distinct from v_contract.freelancer_id then
    raise exception 'NOT_CONTRACT_PARTY' using errcode = '42501';
  end if;
  if exists (select 1 from public.contract_checklists where contract_id = v_contract.id) then
    return 0;
  end if;

  select * into v_project from public.projects where id = v_contract.project_id;
  if v_project.blueprint_id is not null then
    select * into v_bp from public.project_blueprints where id = v_project.blueprint_id and deleted_at is null;
    if found and jsonb_typeof(v_bp.features) = 'array' then
      for v_feat in select value from jsonb_array_elements(v_bp.features)
      loop
        if coalesce(v_feat->>'priority', 'must') = 'must' and nullif(btrim(v_feat->>'name'), '') is not null then
          insert into public.contract_checklists (contract_id, label, category, sort_order)
          values (v_contract.id, '[필수 기능] ' || left(btrim(v_feat->>'name'), 180), 'feature', v_order);
          v_order := v_order + 1;
          v_inserted := v_inserted + 1;
        end if;
      end loop;
    end if;
  end if;

  insert into public.contract_checklists (contract_id, label, category, sort_order) values
    (v_contract.id, '모바일과 PC에서 화면이 깨지지 않고 잘 열리나요?', 'launch', v_order),
    (v_contract.id, '회원가입·로그인 등 핵심 기능이 직접 눌러 봤을 때 정상 동작하나요?', 'launch', v_order + 1),
    (v_contract.id, '원본 소스코드(GitHub) 또는 디자인 원본 파일을 전달받았나요?', 'handover', v_order + 2),
    (v_contract.id, '도메인·배포 계정 소유권과 관리자 접근 권한을 확인했나요?', 'handover', v_order + 3);
  return v_inserted + 4;
end;
$$;

create or replace function public.toggle_contract_checklist(p_item_id uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_item public.contract_checklists%rowtype;
  v_contract public.contracts%rowtype;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_item from public.contract_checklists where id = p_item_id for update;
  if not found then raise exception 'ITEM_NOT_FOUND'; end if;
  select * into v_contract from public.contracts where id = v_item.contract_id and deleted_at is null;
  if not found then raise exception 'CONTRACT_NOT_FOUND'; end if;

  if auth.uid() = v_contract.client_id then
    update public.contract_checklists
      set client_checked_at = case when client_checked_at is null then now() else null end
      where id = v_item.id;
  elsif auth.uid() = v_contract.freelancer_id then
    update public.contract_checklists
      set freelancer_checked_at = case when freelancer_checked_at is null then now() else null end
      where id = v_item.id;
  else
    raise exception 'NOT_CONTRACT_PARTY' using errcode = '42501';
  end if;
  return v_item.id;
end;
$$;

create or replace function public.register_contract_deliverable(
  p_contract_id uuid,
  p_file_name text,
  p_storage_path text,
  p_byte_size bigint,
  p_note text default null,
  p_handoff_url text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_contract public.contracts%rowtype;
  v_project public.projects%rowtype;
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_contract from public.contracts where id = p_contract_id and deleted_at is null;
  if not found then raise exception 'CONTRACT_NOT_FOUND'; end if;
  if v_contract.freelancer_id is distinct from auth.uid() then raise exception 'FREELANCER_REQUIRED' using errcode = '42501'; end if;
  select * into v_project from public.projects where id = v_contract.project_id and deleted_at is null;
  if not found or v_project.status not in ('in_progress', 'delivered') then raise exception 'PROJECT_NOT_ACTIVE'; end if;

  insert into public.contract_deliverables (contract_id, uploader_id, file_name, storage_path, byte_size, note, handoff_url)
  values (
    v_contract.id,
    auth.uid(),
    btrim(p_file_name),
    btrim(p_storage_path),
    p_byte_size,
    nullif(btrim(coalesce(p_note, '')), ''),
    nullif(btrim(coalesce(p_handoff_url, '')), '')
  )
  returning id into v_id;

  perform public.create_notification(
    v_contract.client_id,
    'deliverable_uploaded',
    '최종 작업물이 업로드되었어요',
    '체크포인트 보드에서 작업물을 확인하고 백업해 주세요.',
    '/contracts/' || v_contract.id::text || '/workspace',
    'deliverable:' || v_id::text
  );
  return v_id;
end;
$$;

create or replace function public.handoff_design_to_development(
  p_design_contract_id uuid,
  p_handoff_url text,
  p_handoff_note text default null
) returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_contract public.contracts%rowtype;
  v_project public.projects%rowtype;
  v_dev_project public.projects%rowtype;
  v_dev_contract public.contracts%rowtype;
  v_handoff_id uuid;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  select * into v_contract from public.contracts where id = p_design_contract_id and deleted_at is null for update;
  if not found then raise exception 'CONTRACT_NOT_FOUND'; end if;
  if v_contract.client_id is distinct from auth.uid() then raise exception 'CLIENT_REQUIRED' using errcode = '42501'; end if;

  select * into v_project from public.projects where id = v_contract.project_id and deleted_at is null for update;
  if not found then raise exception 'PROJECT_NOT_FOUND'; end if;
  if v_project.pack_stage is distinct from 'design' or v_project.blueprint_id is null then
    raise exception 'NOT_DESIGN_STAGE';
  end if;
  if p_handoff_url is null or char_length(btrim(p_handoff_url)) not between 4 and 1000 then
    raise exception 'INVALID_INPUT' using errcode = '22023';
  end if;

  -- 디자인 프로젝트가 납품 대기 중이면 완료 승인까지 함께 처리한다.
  if v_project.status = 'delivered' then
    perform public.approve_delivery(v_contract.id);
    update public.projects set completed_at = coalesce(completed_at, now()) where id = v_project.id;
  end if;

  select * into v_dev_project
    from public.projects
    where blueprint_id = v_project.blueprint_id
      and pack_stage = 'development'
      and deleted_at is null
    order by created_at desc
    limit 1;

  insert into public.design_handoffs (blueprint_id, design_contract_id, dev_project_id, handoff_url, handoff_note, handed_off_by)
  values (
    v_project.blueprint_id,
    v_contract.id,
    v_dev_project.id,
    btrim(p_handoff_url),
    nullif(btrim(coalesce(p_handoff_note, '')), ''),
    auth.uid()
  )
  returning id into v_handoff_id;

  if v_dev_project.id is not null then
    select * into v_dev_contract
      from public.contracts
      where project_id = v_dev_project.id
        and deleted_at is null
        and status <> 'cancelled'
      order by created_at desc
      limit 1;

    if v_dev_contract.id is not null then
      perform public.create_notification(
        v_dev_contract.freelancer_id,
        'design_handed_off',
        '디자인이 확정되었어요! 개발을 시작해 주세요',
        '창업가가 디자인을 최종 확인했어요. 체크포인트 보드에서 확정 시안을 바로 확인해 보세요.',
        '/contracts/' || v_dev_contract.id::text || '/workspace',
        'design-handoff:' || v_handoff_id::text
      );
    end if;
  end if;

  return v_handoff_id;
end;
$$;

revoke all on function public.submit_contract_report(uuid, text, text, text, text[]) from PUBLIC, anon, authenticated;
grant execute on function public.submit_contract_report(uuid, text, text, text, text[]) to authenticated;

revoke all on function public.decide_contract_report(uuid, boolean, text) from PUBLIC, anon, authenticated;
grant execute on function public.decide_contract_report(uuid, boolean, text) to authenticated;

revoke all on function public.seed_contract_checklists(uuid) from PUBLIC, anon, authenticated;
grant execute on function public.seed_contract_checklists(uuid) to authenticated;

revoke all on function public.toggle_contract_checklist(uuid) from PUBLIC, anon, authenticated;
grant execute on function public.toggle_contract_checklist(uuid) to authenticated;

revoke all on function public.register_contract_deliverable(uuid, text, text, bigint, text, text) from PUBLIC, anon, authenticated;
grant execute on function public.register_contract_deliverable(uuid, text, text, bigint, text, text) to authenticated;

revoke all on function public.handoff_design_to_development(uuid, text, text) from PUBLIC, anon, authenticated;
grant execute on function public.handoff_design_to_development(uuid, text, text) to authenticated;

commit;
