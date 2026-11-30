-- 0204_project_types.sql  (담당: 2번, 이슈 #58)
-- 0200 다음에 실행합니다. 0205 보다 먼저 실행합니다.
--
-- 하는 일: 프로젝트를 외주(outsourcing)와 기간제(term)로 나누고, 근무 조건 칸을 더합니다.
--   외주: 클라이언트 위치(client_location)
--   기간제: 역할(term_role), 레벨(term_level), 경력 범위(career_min~career_max, 년),
--           월 금액(monthly_amount, 원), 근무 위치(work_location)
-- 이미 있는 프로젝트는 모두 외주로 둡니다. 다른 번호의 표와 함수는 바꾸지 않습니다.

alter table public.projects
  add column if not exists project_type    text not null default 'outsourcing',
  add column if not exists client_location text,
  add column if not exists term_role       text,
  add column if not exists term_level      text,
  add column if not exists career_min      integer,
  add column if not exists career_max      integer,
  add column if not exists monthly_amount  bigint,
  add column if not exists work_location   text;

alter table public.projects drop constraint if exists projects_type_check;
alter table public.projects add constraint projects_type_check check (
  project_type in ('outsourcing', 'term')
  and (client_location is null or client_location in (
    '원격','서울','경기','인천','부산','대구','광주','대전','울산','세종',
    '강원','충북','충남','전북','전남','경북','경남','제주'))
  and (work_location is null or work_location in (
    '원격','서울','경기','인천','부산','대구','광주','대전','울산','세종',
    '강원','충북','충남','전북','전남','경북','경남','제주'))
  and (term_role is null or char_length(term_role) between 1 and 40)
  and (term_level is null or term_level in ('초급','중급','고급','특급'))
  and (career_min is null or career_min between 0 and 50)
  and (career_max is null or career_max between 0 and 50)
  and (career_min is null or career_max is null or career_min <= career_max)
  and (monthly_amount is null or monthly_amount between 0 and 999999999999)
  -- 기간제는 역할·레벨·월 금액·근무 위치가 꼭 있어야 하고, 외주는 기간제 칸을 비웁니다.
  and (
    (project_type = 'term' and term_role is not null and term_level is not null
       and monthly_amount is not null and work_location is not null)
    or
    (project_type = 'outsourcing' and term_role is null and term_level is null
       and career_min is null and career_max is null
       and monthly_amount is null and work_location is null)
  )
);

create index if not exists projects_type_idx on public.projects (project_type) where deleted_at is null;
