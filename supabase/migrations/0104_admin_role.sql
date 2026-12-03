-- 1번 구간. 관리자 역할을 허용한다.
-- 0100 다음에 실행한다. 이미 있는 client, freelancer 값은 그대로다.
-- 다시 실행해도 같은 제약이다.

alter table public.profiles drop constraint if exists profiles_role_check;

alter table public.profiles
  add constraint profiles_role_check
  check (role is null or role in ('client', 'freelancer', 'admin'));
