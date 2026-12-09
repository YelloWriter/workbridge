-- 5-3. 의뢰인에게 가는 수락 알림이 "지금 내가 합의를 진행해야 한다"로 읽히지 않게 한다.
-- 실제로는 프리랜서가 금액에 동의하기를 기다리는 단계다.
-- accept_application 의 수락, 자동 거절, 프리랜서 알림은 0602 와 같다. 의뢰인 알림 본문만 바꾼다.
-- 상태값 이름은 바꾸지 않는다.

begin;

create or replace function public.accept_application(p_application_id uuid, p_agreed_amount numeric)
returns uuid language plpgsql security definer set search_path = '' as $$
declare
  v_project_id uuid;
  v_project public.projects%rowtype;
  v_app public.applications%rowtype;
  v_other record;
  v_now timestamptz := clock_timestamp();
  v_round text := extract(epoch from v_now)::bigint::text;
begin
  if auth.uid() is null then raise exception 'AUTH_REQUIRED' using errcode = '42501'; end if;
  if p_agreed_amount is null or p_agreed_amount not between 1 and 999999999999
    or p_agreed_amount <> trunc(p_agreed_amount) then raise exception 'INVALID_INPUT' using errcode = '22023'; end if;

  select project_id into v_project_id from public.applications where id = p_application_id and deleted_at is null;
  select * into v_project from public.projects where id = v_project_id for update;
  if not found or v_project.deleted_at is not null then raise exception 'PROJECT_NOT_FOUND'; end if;

  if v_project.client_id <> auth.uid() or not exists (
    select 1 from public.profiles where id = auth.uid() and role = 'client' and deleted_at is null
  ) then raise exception 'OWNER_REQUIRED' using errcode = '42501'; end if;

  select * into v_app from public.applications where id = p_application_id and deleted_at is null for update;
  if not found then raise exception 'APPLICATION_NOT_FOUND'; end if;

  if v_app.status = 'accepted' and v_project.status = 'contract_pending'
    and v_app.accepted_agreed_amount = p_agreed_amount then return v_app.id; end if;

  if v_app.status <> 'pending' then raise exception 'APPLICATION_ALREADY_DECIDED'; end if;
  if not exists (select 1 from public.profiles where id = v_app.freelancer_id
    and role = 'freelancer' and deleted_at is null) then raise exception 'APPLICANT_UNAVAILABLE'; end if;
  if v_project.status <> 'recruiting' then raise exception 'RECRUITMENT_CLOSED'; end if;

  update public.applications
    set status = 'accepted', accepted_agreed_amount = p_agreed_amount,
        accepted_at = v_now, updated_at = v_now
    where id = v_app.id;

  for v_other in
    update public.applications
      set status = 'rejected', reject_reason = 'auto', updated_at = v_now
      where project_id = v_project_id and status = 'pending' and deleted_at is null
      returning id, freelancer_id
  loop
    perform public.create_notification(
      v_other.freelancer_id,
      'application_auto_rejected',
      '지원 결과가 결정되었습니다',
      '다른 지원자가 선정되어 이번 지원이 종료되었습니다.',
      '/me/applications',
      'auto:' || v_other.id
    );
  end loop;

  update public.projects set status = 'contract_pending' where id = v_project_id;

  perform public.create_notification(
    v_app.freelancer_id,
    'application_accepted',
    '금액 합의가 시작되었습니다',
    '의뢰인이 제안 금액을 확인했습니다. 계약 목록에서 동의하거나 포기할 수 있습니다.',
    '/contracts#application-' || v_app.id,
    'accepted:' || v_app.id || ':' || v_round
  );
  perform public.create_notification(
    v_project.client_id,
    'application_accepted',
    '지원자 선정이 완료되었습니다',
    '다른 미처리 지원서는 자동 거절되었습니다. 프리랜서가 금액에 동의하면 계약서가 만들어집니다. 동의를 기다려 주세요.',
    '/projects/' || v_project_id || '/applicants',
    'accepted-owner:' || v_app.id || ':' || v_round
  );
  return v_app.id;
end;
$$;

revoke all on function public.accept_application(uuid, numeric) from public, anon, authenticated;
grant execute on function public.accept_application(uuid, numeric) to authenticated;

commit;
