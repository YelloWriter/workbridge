-- 0207_similar_projects.sql  (담당: 2번, 이슈 #60)
-- 0202 다음에 실행합니다.
--
-- 하는 일: 만들고 싶은 것을 적은 문장으로 비슷한 프로젝트를 찾습니다.
--   문장을 낱말로 나눠(2글자 이상, 최대 20개), 제목·기술·설명에 그 낱말이 들어 있으면 점수를 줍니다.
--   제목 3점, 기술 2점, 설명 1점. "쇼핑몰을" 처럼 끝에 조사가 붙은 낱말은 마지막 한 글자를 뗀 낱말도 찾습니다.
--   AI 를 쓰지 않는 단순한 방식입니다. 삭제된 프로젝트는 빼고, 모집 상태와 관계없이 사례로 보여 줍니다.

create or replace function public.similar_projects(p_text text, p_limit integer default 10)
returns table (
  id uuid, client_id uuid, title text, description text, category text, skills text[],
  budget bigint, recruit_start_at timestamptz, recruit_end_at timestamptz,
  status text, display_status text, created_at timestamptz,
  score integer
)
language sql
stable
security definer
set search_path = ''
as $$
  with words as (
    select distinct w
      from (
        select lower(t) as w
          from regexp_split_to_table(left(coalesce(p_text, ''), 500), '[^[:alnum:]가-힣]+') t
         where char_length(t) >= 2
        union
        select lower(left(t, char_length(t) - 1))
          from regexp_split_to_table(left(coalesce(p_text, ''), 500), '[^[:alnum:]가-힣]+') t
         where char_length(t) >= 3 and t ~ '[가-힣]$'
      ) a
     limit 20
  ),
  scored as (
    select p.*,
           (select coalesce(sum(
                     case when p.title ilike '%' || w.w || '%' then 3 else 0 end
                   + case when exists (select 1 from unnest(p.skills) s where lower(s) like '%' || w.w || '%') then 2 else 0 end
                   + case when p.description ilike '%' || w.w || '%' then 1 else 0 end), 0)::integer
              from words w) as sc
      from public.projects p
     where p.deleted_at is null
  )
  select s.id, s.client_id, s.title, s.description, s.category, s.skills,
         s.budget, s.recruit_start_at, s.recruit_end_at, s.status,
         public.project_display_status(s.status, s.recruit_start_at, s.recruit_end_at),
         s.created_at, s.sc
    from scored s
   where s.sc > 0
   order by s.sc desc, s.created_at desc, s.id
   limit least(greatest(coalesce(p_limit, 10), 1), 30);
$$;

revoke all on function public.similar_projects(text, integer) from public;
grant execute on function public.similar_projects(text, integer) to anon, authenticated, service_role;
