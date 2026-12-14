# WorkBridge 세부명세서 — AI 프로젝트 구체화 · 런칭 팩 · 체류형 진행 보드 (2인 병렬 개발)

| 항목 | 내용 |
| --- | --- |
| 버전 / 기준일 | 1.0 / 2026-12-11 (KST) |
| 기준 `main` | `94b88c0` |
| 상위 문서 | [기획서](./startup-launch-studio-proposal.md), [기능명세서](./startup-launch-studio.md) |
| 준수 문서 | `docs/TEAM.md`, `AGENTS.md` |
| 병렬 분담 | Track A (`feat/launch-studio-intake`) / Track B (`feat/launch-studio-workspace`) |

---

## 1. 2인 파일·폴더 소유권 경계 (충돌 방지 약속)

### Track A (팀원 1 — 발주 전 구체화·런칭 팩)
| 구분 | 경로 | 책임 |
| --- | --- | --- |
| DB SQL | `supabase/migrations/0700_project_blueprints.sql` | `project_blueprints` 테이블·RLS, `projects.blueprint_id`·`projects.launch_pack` 컬럼, `save_project_blueprint` RPC |
| 스튜디오 화면 | `src/app/studio/page.tsx`, `src/app/studio/[blueprintId]/page.tsx` | 아이디어 한 줄 입력, 생성 결과·랜딩 미리보기, 기능 우선순위 편집 |
| 스튜디오 액션 | `src/app/studio/actions.ts` | `generateBlueprintAction`, `updateBlueprintFeaturesAction` |
| 스튜디오 컴포넌트 | `src/components/studio/blueprint-schema.ts`, `generate-blueprint.ts`, `landing-preview.tsx`, `pack-selector.tsx` | Zod 검증, `server-only` OpenAI 호출(`gpt-5.6-luna`), 랜딩 미리보기 UI, 런칭 팩 선택 UI |
| 기존 화면 보완 | `src/app/page.tsx`, `src/components/layout/header.tsx`, `src/app/projects/new/page.tsx`, `src/components/projects/project-form.tsx`, `src/app/projects/actions.ts`, `src/app/projects/[id]/page.tsx` | 홈 CTA, 헤더 `AI 기획 스튜디오` 링크, `?blueprint=` 프리필, `launch_pack` 저장, 프로젝트 상세 기능·우선순위 표시 |

### Track B (팀원 2 — 계약 후 보고·확인 보드·체크리스트·7일/30일 만료)
| 구분 | 경로 | 책임 |
| --- | --- | --- |
| DB SQL | `supabase/migrations/0710_contract_workspace.sql` | `contract_reports`, `contract_checklists`, `contract_deliverables` 테이블·RLS, `notifications` 타입 4종 확장, `projects.completed_at` 보강, Storage 버킷 2종 및 정책, RPC 5종 + `pg_cron` 만료 배치 |
| 워크스페이스 화면 | `src/app/contracts/[id]/workspace/page.tsx` | 보고 타임라인, 의뢰인 확인 버튼, AI 런칭 체크리스트, 최종 작업물 업로드/다운로드, 만료 D-day 배너 |
| 워크스페이스 액션 | `src/app/contracts/[id]/workspace/actions.ts` | `createReport`, `confirmReport`, `toggleChecklistItem`, `registerDeliverable` |
| 다운로드·크론 API | `src/app/api/contracts/[id]/logs/route.ts`, `src/app/api/cron/workspace-retention/route.ts` | 7일 이내 작업 로그 JSON/Markdown 다운로드, 7일/30일 사전 알림 및 Storage 파일 자동 삭제 |
| 워크스페이스 컴포넌트 | `src/components/workspace/report-form.tsx`, `report-timeline.tsx`, `launch-checklist.tsx`, `deliverable-box.tsx`, `retention-banner.tsx` | 보고 등록 폼(이미지 최대 3장), 타임라인·확인 버튼, 체크리스트, 파일 보관함, 만료 안내 배너 |
| 기존 화면 보완 | `src/app/contracts/[id]/page.tsx`, `src/app/payments/history/page.tsx`, `src/lib/notifications.ts` | 진행 보드 진입 버튼·체크리스트 요약·만료 배너, 정산 내역 다운로드 링크, 알림 타입 4종 유니온 추가 |

---

## 2. 데이터베이스 상세 명세

### 2.1 Track A SQL — `supabase/migrations/0700_project_blueprints.sql`

#### 테이블 `public.project_blueprints`
| 컬럼 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | `uuid` | PK, `default gen_random_uuid()` | 기획안 고유 ID |
| `author_id` | `uuid` | NOT NULL, FK → `profiles(id)` | 생성한 사용자 ID |
| `idea_prompt` | `text` | NOT NULL, `5..500자` | 사용자가 입력한 한 줄 아이디어 |
| `launch_pack` | `text` | NOT NULL, `default 'custom'`, CHECK (`custom`, `landing_1w`, `web_mvp_3w`, `app_launch_4w`) | 선택한 목적형 런칭 팩 |
| `title` | `text` | NOT NULL, `2..100자` | AI가 제안한 프로젝트 제목 |
| `summary` | `text` | NOT NULL, `10..2000자` | 서비스 요약 설명 |
| `landing_draft` | `jsonb` | NOT NULL | `{ headline, subheadline, ctaLabel, sections: [{ title, body }] }` |
| `features` | `jsonb` | NOT NULL | `[{ id, name, description, priority: 'must'\|'should'\|'later', scope, unit_price, basis, estimated_days }]` |
| `total_amount` | `numeric(12,0)` | NOT NULL, `10000..999999999999` | 선택된 기능 예상 금액 합계 |
| `estimated_days` | `integer` | NOT NULL, `1..365` | 예상 총 개발 기간(일) |
| `created_at` | `timestamptz` | NOT NULL, `default now()` | 생성 시각 |
| `updated_at` | `timestamptz` | NOT NULL, `default now()` | 수정 시각 |
| `deleted_at` | `timestamptz` | NULL | 소프트 삭제 시각 |

#### 기존 `public.projects` 컬럼 추가
```sql
alter table public.projects
  add column if not exists launch_pack text not null default 'custom'
    check (launch_pack in ('custom', 'landing_1w', 'web_mvp_3w', 'app_launch_4w')),
  add column if not exists pack_stage text not null default 'single'
    check (pack_stage in ('single', 'design', 'development')),
  add column if not exists blueprint_id uuid references public.project_blueprints(id);
```
- 2-빌더 릴레이 런칭 팩(`web_mvp_3w`, `app_launch_4w` 등) 등록 시 Track A는 같은 `blueprint_id`를 공유하는 `pack_stage = 'design'` 프로젝트(예산 비율 기본 30%, 조정 가능)와 `pack_stage = 'development'` 프로젝트(예산 비율 기본 70%) 2건을 한 번에 생성한다.

#### RLS 정책 (`project_blueprints`)
- `SELECT`: `deleted_at is null and (author_id = (select auth.uid()) or exists (select 1 from public.projects p where p.blueprint_id = project_blueprints.id and p.deleted_at is null))`
  - 작성자 본인이거나, 실제 프로젝트에 연결된 기획안이면 프로젝트 상세·계약 워크스페이스에서 읽기 가능.
- `INSERT` / `UPDATE`: `author_id = (select auth.uid())` (또는 `save_project_blueprint` RPC 경유).

---

### 2.2 Track B SQL — `supabase/migrations/0710_contract_workspace.sql`

#### 1) `public.projects.completed_at` 보강
- `alter table public.projects add column if not exists completed_at timestamptz;`
- `approve_delivery` 및 `approve_due_deliveries`에서 `status = 'completed'` 전환 시 `completed_at = now()` 기록. (기존 완료 프로젝트는 `coalesce(completed_at, updated_at, now())`로 폴백)

#### 2) `public.contract_reports` (비동기 보고 · 의뢰인 확인 타임라인)
| 컬럼 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | `uuid` | PK, `default gen_random_uuid()` | 보고 ID |
| `contract_id` | `uuid` | NOT NULL, FK → `contracts(id)` | 연결 계약 |
| `author_id` | `uuid` | NOT NULL, FK → `profiles(id)` | 작성 프리랜서 |
| `title` | `text` | NOT NULL, `2..100자` | 보고 단계 제목 (예: "1차 홈 화면 시안 보고") |
| `summary` | `text` | NOT NULL, `10..3000자` | 작업 진척 요약 |
| `decision_prompt` | `text` | NULL, `<= 1000자` | 의뢰인이 확인/결정할 질문 또는 선택지 |
| `attachment_paths` | `text[]` | NOT NULL, `default '{}'` (최대 3개) | `work-reports` 버킷 저장 경로 |
| `status` | `text` | NOT NULL, CHECK (`pending_confirm`, `confirmed`, `revision_requested`) | 확인 상태 |
| `client_feedback` | `text` | NULL, `<= 1000자` | 의뢰인 확인 메모 또는 보완 요청 |
| `confirmed_at` | `timestamptz` | NULL | 의뢰인 확정 시각 |
| `media_expired_at` | `timestamptz` | NULL | 7일 경과 후 첨부 미디어 삭제 시각 |
| `created_at` | `timestamptz` | NOT NULL, `default now()` | 등록 시각 |
| `deleted_at` | `timestamptz` | NULL | 소프트 삭제 |

#### 3) `public.contract_checklists` (비개발자용 AI 런칭 체크리스트)
| 컬럼 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | `uuid` | PK, `default gen_random_uuid()` | 항목 ID |
| `contract_id` | `uuid` | NOT NULL, FK → `contracts(id)` | 연결 계약 |
| `label` | `text` | NOT NULL, `2..200자` | 검수 항목명 |
| `category` | `text` | NOT NULL, CHECK (`feature`, `launch`, `handover`) | 기능 / 런칭 / 소유권 이전 |
| `freelancer_checked_at` | `timestamptz` | NULL | 프리랜서 자체 확인 시각 |
| `client_checked_at` | `timestamptz` | NULL | 의뢰인 최종 확인 시각 |
| `sort_order` | `integer` | NOT NULL, `default 0` | 표시 순서 |
| `created_at` | `timestamptz` | NOT NULL, `default now()` | 생성 시각 |

#### 4) `public.contract_deliverables` (최종 작업물 보관함 — 30일 만료)
| 컬럼 | 타입 | 제약 | 설명 |
| --- | --- | --- | --- |
| `id` | `uuid` | PK, `default gen_random_uuid()` | 작업물 ID |
| `contract_id` | `uuid` | NOT NULL, FK → `contracts(id)` | 연결 계약 |
| `uploader_id` | `uuid` | NOT NULL, FK → `profiles(id)` | 업로드 프리랜서 |
| `file_name` | `text` | NOT NULL, `1..200자` | 원본 파일명 |
| `storage_path` | `text` | NOT NULL | `work-deliverables` 버킷 경로 (`<contract_id>/<uuid>-<safe_name>`) |
| `byte_size` | `bigint` | NOT NULL, `1..104857600` (최대 100MB) | 파일 크기 |
| `note` | `text` | NULL, `<= 1000자` | 작업물 설명 |
| `expired_at` | `timestamptz` | NULL | 30일 경과 후 파일 삭제 시각 |
| `created_at` | `timestamptz` | NOT NULL, `default now()` | 업로드 시각 |
| `deleted_at` | `timestamptz` | NULL | 소프트 삭제 |

#### 5) RLS 및 Storage 버킷 정책
- 세 테이블 모두 `RLS ENABLED`: 해당 `contract_id`의 `client_id` 또는 `freelancer_id`만 `SELECT` 가능 (직접 `INSERT`/`UPDATE`는 차단하고 아래 `SECURITY DEFINER` RPC만 허용).
- Storage 버킷 (Private):
  - `work-reports`: 이미지(`image/png`, `image/jpeg`, `image/webp`), 파일당 5MB 제한. 해당 계약 프리랜서만 업로드, 계약 당사자만 서명 URL(`createSignedUrl(path, 60)`)로 조회.
  - `work-deliverables`: `zip`, `pdf`, `png`, `jpg`, `fig` 등, 파일당 100MB 제한. 해당 계약 프리랜서만 업로드, 계약 당사자만 만료 전 서명 URL 다운로드.

---

## 3. 서버 인터페이스 · RPC · 오류 코드

### 3.1 Track A — Zod 검증 스키마 (`src/components/studio/blueprint-schema.ts`)
- `idea_prompt`: `z.string().trim().min(5).max(500)`
- `launch_pack`: `z.enum(["custom", "landing_1w", "web_mvp_3w", "app_launch_4w"])`
- `features`: 최소 3개, 최대 12개, 각 항목 `priority: z.enum(["must", "should", "later"])`, `unit_price: z.number().int().min(10000).max(500000000)`, `basis: z.string().min(1).max(300)`, `estimated_days: z.number().int().min(1).max(180)`.
- `total_amount`는 `features` 중 선택된 항목(`must` + `should`)의 `unit_price` 합계와 일치하도록 서버에서 직접 재계산한다.

### 3.2 Track B — RPC 함수 명세 (`0710_contract_workspace.sql`)
| RPC 함수 | 호출 권한 | 동작 | 주요 오류 코드 |
| --- | --- | --- | --- |
| `submit_contract_report(p_contract_id, p_title, p_summary, p_decision_prompt, p_attachment_paths)` | 해당 계약 프리랜서 | `in_progress`/`delivered` 상태에서 보고 행 생성 + 의뢰인에게 `report_submitted` 알림 | `CONTRACT_NOT_FOUND`, `FREELANCER_REQUIRED`, `PROJECT_NOT_ACTIVE`, `INVALID_INPUT` |
| `decide_contract_report(p_report_id, p_confirm boolean, p_feedback text)` | 해당 계약 의뢰인 | `pending_confirm` 보고를 `confirmed` 또는 `revision_requested`로 확정 + 프리랜서에게 `report_confirmed` 알림 | `REPORT_NOT_FOUND`, `CLIENT_REQUIRED`, `REPORT_ALREADY_DECIDED` |
| `seed_contract_checklists(p_contract_id)` | 계약 당사자 | 체크리스트가 비어 있을 때 1회만 `projects.blueprint_id`의 `must` 기능 + 기본 런칭 검수 4항목 삽입 (멱등) | `CONTRACT_NOT_FOUND`, `NOT_CONTRACT_PARTY` |
| `toggle_contract_checklist(p_item_id)` | 계약 당사자 | 프리랜서는 `freelancer_checked_at`, 의뢰인은 `client_checked_at` 토글 | `ITEM_NOT_FOUND`, `NOT_CONTRACT_PARTY`, `DEAL_ALREADY_DONE` |
| `register_contract_deliverable(p_contract_id, p_file_name, p_storage_path, p_byte_size, p_note)` | 해당 계약 빌더 | 업로드된 작업물 메타데이터 기록 + 창업가에게 `deliverable_uploaded` 알림 | `CONTRACT_NOT_FOUND`, `FREELANCER_REQUIRED`, `PROJECT_NOT_ACTIVE`, `INVALID_INPUT` |
| `handoff_design_to_development(p_design_contract_id, p_handoff_url, p_handoff_note)` | 해당 디자인 계약 창업가 | `pack_stage = 'design'` 계약의 완료 승인(`approve_delivery`) 처리 후, 같은 `blueprint_id`의 `pack_stage = 'development'` 프로젝트/계약에 확정 디자인 링크·산출물을 연결하고 개발자 빌더에게 `design_handed_off` 알림 발송 | `CONTRACT_NOT_FOUND`, `CLIENT_REQUIRED`, `NOT_DESIGN_STAGE`, `PROJECT_NOT_DELIVERED` |

- **개발자 체크포인트 보드 디자인 연동**: `pack_stage = 'development'` 계약의 `/contracts/[id]/workspace`를 열 때, 같은 `blueprint_id`의 `pack_stage = 'design'` 계약에서 확정된 최종 작업물(`contract_deliverables`)과 핸드오프 링크(`handoff_url`)를 상단 **`확정된 디자인 산출물`** 카드로 자동 노출한다(개발자 빌더에게 읽기 전용 서명 URL 발급 허용).

### 3.3 작업 로그 다운로드 및 7일/30일 만료 크론 명세 (Track B)
1. **`GET /api/contracts/[id]/logs?format=md|json`**:
   - 계약 당사자 세션 확인 → 프로젝트 완료 시각(`completed_at`) 기준 **7일 초과 시 `410 Gone`**(`"작업 로그 다운로드 기한(완료 후 7일)이 만료되었습니다."`) 반환.
   - 7일 이내이면 계약 메타데이터 + 보고/확인 타임라인 + 체크리스트 완료 이력을 `Content-Disposition: attachment` 파일로 내려준다.
2. **`GET /api/cron/workspace-retention`** (`Authorization: Bearer $CRON_SECRET`):
   - **사전 알림**: `completed_at + interval '5 days' <= now()`(로그 D-2) 또는 `completed_at + interval '27 days' <= now()`(작업물 D-3)인 계약 양측에 `retention_expiring` 알림 발송 (`event_key`로 1회 보장).
   - **7일 만료 정리**: `completed_at + interval '7 days' <= now()`이고 `media_expired_at is null`인 `contract_reports`의 `attachment_paths`를 Supabase Storage `work-reports` 버킷에서 삭제하고 `media_expired_at = now()`, `attachment_paths = '{}'`로 갱신.
   - **30일 만료 정리**: `completed_at + interval '30 days' <= now()`이고 `expired_at is null`인 `contract_deliverables`의 `storage_path`를 `work-deliverables` 버킷에서 삭제하고 `expired_at = now()`로 갱신.

---

## 4. 2인 병렬 개발 순서 및 통합 QA 체크리스트

### 권장 작업 순서
1. **1일차 (DB·핵심 API)**: Track A `0700_project_blueprints.sql` + `/studio` 생성 / Track B `0710_contract_workspace.sql` + `/contracts/[id]/workspace` 보고·확인 루프
2. **2일차 (기존 화면 연동)**: Track A `/projects/new?blueprint=` 프리필·런칭 팩·`/projects/[id]` 표시 / Track B 체크리스트·작업물 보관함·`/contracts/[id]` & `/payments/history` 연결
3. **3일차 (배치·통합 QA)**: Track B 7일 로그 다운로드 API·`/api/cron/workspace-retention` 만료 배치 → 두 브랜치 `main` 병합 후 아래 통합 시나리오 점검

### 통합 QA 체크리스트
- [ ] **Track A**: `/studio`에서 *"예약 앱을 만들고 싶어요"* 입력 → 랜딩 초안 + 기능 우선순위 + 예상 견적·산정 근거 + 예상 기간 생성 확인
- [ ] **Track A**: `[이 기획안으로 프로젝트 등록하기]` 클릭 → `/projects/new?blueprint=...` 자동 프리필 및 `launch_pack` 선택 후 등록 → `/projects/[id]`에 런칭 팩 배지·기능 우선순위 표시 확인
- [ ] **Track B**: 체결·결제 완료(`in_progress`) 계약에서 프리랜서가 보고 등록 → 의뢰인 알림 수신 → 의뢰인이 `[확인 및 방향 확정]` 클릭 → 확정 시각 잠금 및 프리랜서 알림 확인
- [ ] **Track B**: AI 런칭 체크리스트(Track A의 `Must` 기능 자동 시드 포함) 체크 → 납품 요청·완료 승인 흐름 확인
- [ ] **Track B**: 완료 후 7일 이내 작업 로그 다운로드 성공 / 7일 초과 시 `410` 차단 및 보고 첨부 이미지 삭제 확인 / 30일 초과 시 작업물 삭제 및 만료 문구 표시 확인
