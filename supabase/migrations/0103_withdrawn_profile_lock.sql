-- 1번. 탈퇴한 프로필은 로그인한 본인이 되돌리거나 다른 칸을 고치지 못한다.
-- 0102 다음에 이 파일만 실행한다. 함수와 트리거는 다시 실행해도 같은 결과다.

create or replace function public.lock_withdrawn_profile()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.deleted_at is not null and (select auth.uid()) is not null then
    raise exception 'withdrawn profile cannot be changed';
  end if;
  return new;
end;
$$;

revoke all on function public.lock_withdrawn_profile() from public, anon;
grant execute on function public.lock_withdrawn_profile() to authenticated;

drop trigger if exists profiles_lock_withdrawn on public.profiles;

create trigger profiles_lock_withdrawn
  before update on public.profiles
  for each row
  execute function public.lock_withdrawn_profile();
