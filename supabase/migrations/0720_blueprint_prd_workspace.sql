-- 0720: AI 런칭 스튜디오 PRD 워크스페이스 확장 (Manyfast REA 분석 기반)
-- PRD 구조화 문서, 빈칸/누락 진단(field_gaps), 유저플로우, 와이어프레임 스토리보드, 5대 관점 AI 기획 검토(제안 승인/무시)
begin;

alter table public.project_blueprints
  add column if not exists prd_doc jsonb not null default '{}'::jsonb,
  add column if not exists user_flows jsonb not null default '[]'::jsonb,
  add column if not exists wireframes jsonb not null default '[]'::jsonb,
  add column if not exists ai_reviews jsonb not null default '[]'::jsonb;

commit;
