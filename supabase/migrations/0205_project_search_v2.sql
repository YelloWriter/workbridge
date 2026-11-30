-- 0205_project_search_v2.sql  (담당: 2번, 이슈 #56 #57 #58)
-- 0202, 0204 다음에 실행합니다.
--
-- 하는 일: 목록 검색 함수 search_projects_v2 를 새로 만듭니다. 0202 의 search_projects 는 그대로 둡니다.
--   #56 검색 대상 고르기: p_target = all(제목·설명·기술) | title | skills | description
--   #57 지원 적은 순: p_sort = applicants (지원자 수가 적은 순, 같으면 최신순)
--   #58 유형 필터: p_project_type = outsourcing | term
-- 화면은 이 함수가 없으면 0202 의 search_projects 로 되돌아가서, SQL 실행 전에도 목록이 깨지지 않습니다.

create or replace function public.search_projects_v2(
  p_q             text default null,
  p_target        text default 'all',         -- all | title | skills | description
  p_category      text default null,
  p_budget_min    bigint default null,
  p_budget_max    bigint default null,
  p_skills        text[] default null,
  p_deadline_from timestamptz default null,
  p_deadline_to   timestamptz default null,
  p_status        text default null,          -- scheduled | recruiting | closed (화면 표시 기준)
  p_project_type  text default null,          -- outsourcing | term
  p_sort          text default 'latest',      -- latest | deadline | budget | applicants
  p_limit         integer default 10,
  p_offset        integer default 0
) returns table (
  id uuid, client_id uuid, title text, description text, category text, skills text[],
  budget bigint, recruit_start_at timestamptz, recruit_end_at timestamptz,
  status text, display_status text, created_at timestamptz,
  project_type text, client_location text, term_role text, term_level text,
  career_min integer, career_max integer, monthly_amount bigint, work_location text,
  applicant_count integer,
  total_count bigint
)
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_q   text := nullif(btrim(p_q), '');
  v_pat text;
  v_target text := case when p_target in ('title', 'skills', 'description') then p_target else 'all' end;
  v_limit integer := least(greatest(coalesce(p_limit, 10), 1), 50);
  v_offset integer := greatest(coalesce(p_offset, 0), 0);
begin
  -- % 와 _ 는 검색 기호가 아니라 글자로 취급합니다. (0202 와 같음)
  v_pat := case
    when v_q is null then null
    else '%' || replace(replace(replace(v_q, '\', '\\'), '%', '\%'), '_', '\_') || '%'
  end;

  return query
  with picked as (
    select p.*,
           public.project_display_status(p.status, p.recruit_start_at, p.recruit_end_at) as ds,
           coalesce((select c.applicant_count
                       from public.project_applicant_counts(array[p.id]) c), 0) as ac
      from public.projects p
     where p.deleted_at is null
       and (v_pat is null
            or (v_target in ('all', 'title') and p.title ilike v_pat)
            or (v_target in ('all', 'description') and p.description ilike v_pat)
            or (v_target in ('all', 'skills') and exists (
                  select 1 from unnest(p.skills) s where s ilike v_pat)))
       and (p_category is null or p.category = p_category)
       and (p_budget_min is null or p.budget >= p_budget_min)
       and (p_budget_max is null or p.budget <= p_budget_max)
       and (p_skills is null or cardinality(p_skills) = 0 or p.skills && p_skills)
       and (p_deadline_from is null or p.recruit_end_at >= p_deadline_from)
       and (p_deadline_to is null or p.recruit_end_at <= p_deadline_to)
       and (p_project_type is null or p.project_type = p_project_type)
  )
  select x.id, x.client_id, x.title, x.description, x.category, x.skills,
         x.budget, x.recruit_start_at, x.recruit_end_at,
         x.status, x.ds, x.created_at,
         x.project_type, x.client_location, x.term_role, x.term_level,
         x.career_min, x.career_max, x.monthly_amount, x.work_location,
         x.ac,
         count(*) over ()
    from picked x
   where p_status is null or x.ds = p_status
   order by
     case when p_sort = 'budget' then x.budget end desc nulls last,
     case when p_sort = 'deadline' then (x.ds = 'closed')::integer end asc nulls last,
     case when p_sort = 'deadline' then x.recruit_end_at end asc nulls last,
     case when p_sort = 'applicants' then x.ac end asc nulls last,
     x.created_at desc, x.id
   limit v_limit offset v_offset;
end;
$$;

revoke all on function public.search_projects_v2(text, text, text, bigint, bigint, text[], timestamptz, timestamptz, text, text, text, integer, integer) from public;
grant execute on function public.search_projects_v2(text, text, text, bigint, bigint, text[], timestamptz, timestamptz, text, text, text, integer, integer)
  to anon, authenticated, service_role;
