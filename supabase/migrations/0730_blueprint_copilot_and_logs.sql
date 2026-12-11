-- 0730: AI 런칭 스튜디오 심층 고도화 (Manyfast REA 심층 분석 기반)
-- AI PM 코파일럿 대기 제안(pending_proposals) + 행위자별 변경·결정 이력(activity_logs)
begin;

alter table public.project_blueprints
  add column if not exists pending_proposals jsonb not null default '[]'::jsonb,
  add column if not exists activity_logs jsonb not null default '[]'::jsonb;

commit;
