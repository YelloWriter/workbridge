# 빌드업 · WorkBridge

창업가와 빌더가 기획부터 계약, 테스트 결제, 납품과 후기까지 진행하는 프로젝트 플랫폼입니다.

[서비스](https://bildup.site/) · [프로젝트 관리](docs/submission/Workspace.md) · [서버 명세](docs/submission/ServerAPI.md) · [ERD](docs/submission/ERD.svg) · [편집 원본](docs/submission/ERD.dot) · [SQL](supabase/migrations)

## 2026.12.14 제출 기준

운영 대표 주소는 https://bildup.site 입니다. Google OAuth 복귀 경로는 /auth/callback입니다. 테스트 결제만 지원합니다. 아래의 11월과 12월 초 문서는 당시 작업 기록입니다.

## 빈 개발 환경에서 재현하기

1. main을 체크아웃하고 프로젝트 루트에서 `npm ci`를 실행합니다. `.env.example`을 `.env.local`로 복사합니다. 테스트 전용 Supabase URL과 공개 키, 로컬 사이트 주소를 지정합니다. CRON_SECRET은 서버 환경에만 지정합니다. 서비스 역할 키와 AI 및 PG 비밀키는 서버에서만 관리합니다.
2. 운영 데이터가 없는 별도 Supabase 프로젝트의 SQL Editor에서 supabase/migrations의 SQL을 파일명 숫자 순으로 0100부터 0201까지 적용합니다. [기본 시드](https://github.com/YelloWriter/workbridge/blob/main/supabase/seed.sql)를 한 번 실행하고 나머지 마이그레이션을 0202부터 0760까지 순서대로 적용합니다. 0400과 충돌하는 구형 임시 시드 0502_demo_contract.sql은 제외합니다. 기존 운영 DB에서 재실행하지 마세요.
3. 시연 계정은 로컬에서만 사용하고 외부 접속이 가능한 환경에서는 공개된 기본 비밀번호를 사용하지 마세요. Auth 제공자와 /auth/callback 허용 주소를 설정하고 결제는 테스트 키로만 실행합니다. `npm run dev`로 실행한 후 서로 다른 의뢰인과 프리랜서 계정으로 모집, 지원, 계약, 테스트 결제, 납품, 리뷰 순서로 점검합니다.
4. 로컬 Supabase에서 43개 마이그레이션과 시드를 실행해 공개 테이블 25개, 전체 RLS 활성화, 프로필 2개와 프로젝트 3개를 확인했습니다. 시드 계정의 비밀번호는 각각 무작위입니다. 별도 테스트 환경의 Auth에서 개별 설정하세요.

## 테이블과 행 수준 보안

공개 스키마 전 테이블에서 RLS 활성화를 확인했습니다. 표의 링크는 최초 정의입니다. 정책은 운영 카탈로그의 이름을 표시합니다. 정책이 없는 경우 일반 사용자에게 직접 접근을 허용하지 않으며 별도 권한과 RPC가 있는지 확인해야 합니다. SQL의 USING, WITH CHECK, 함수 권한과 후속 변경은 위 마이그레이션 원본을 확인하세요.

|테이블|열과 타입|RLS 정책|
|---|---|---|
|[ai_estimates](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0400_ai_estimates.sql)|id uuid<br>project_id uuid<br>client_id uuid<br>items jsonb<br>total_amount bigint<br>created_at timestamptz<br>deleted_at timestamptz|ai_estimates_select_own_client|
|[application_requests](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0304_application_requests.sql)|id uuid<br>project_id uuid<br>client_id uuid<br>freelancer_id uuid<br>message text<br>created_at timestamptz<br>deleted_at timestamptz|application_requests_parties_read|
|[applications](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0300_applications.sql)|id uuid<br>project_id uuid<br>freelancer_id uuid<br>cover_letter text<br>proposed_amount numeric(12, 0)<br>proposed_days integer<br>status text<br>reject_reason text<br>accepted_agreed_amount numeric(12, 0)<br>accepted_at timestamptz<br>created_at timestamptz<br>updated_at timestamptz<br>deleted_at timestamptz|applications_participants_read|
|[bookmarks](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0201_bookmarks.sql)|user_id uuid<br>project_id uuid<br>created_at timestamptz|bookmarks_select_own<br>bookmarks_insert_own<br>bookmarks_delete_own|
|[contract_checklists](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0710_contract_workspace.sql)|id uuid<br>contract_id uuid<br>label text<br>category text<br>freelancer_checked_at timestamptz<br>client_checked_at timestamptz<br>sort_order integer<br>created_at timestamptz|contract_checklists_party_select|
|[contract_deliverables](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0710_contract_workspace.sql)|id uuid<br>contract_id uuid<br>uploader_id uuid<br>file_name text<br>storage_path text<br>byte_size bigint<br>note text<br>handoff_url text<br>expired_at timestamptz<br>created_at timestamptz<br>deleted_at timestamptz|contract_deliverables_party_select|
|[contract_extensions](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0600_deal_flow.sql)|id uuid<br>contract_id uuid<br>extra_days integer<br>reason text<br>status text<br>created_at timestamptz<br>decided_at timestamptz<br>deleted_at timestamptz|contract_extensions_party_read|
|[contract_reports](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0710_contract_workspace.sql)|id uuid<br>contract_id uuid<br>author_id uuid<br>title text<br>summary text<br>decision_prompt text<br>attachment_paths text[]<br>status text<br>client_feedback text<br>confirmed_at timestamptz<br>media_expired_at timestamptz<br>created_at timestamptz<br>deleted_at timestamptz|contract_reports_party_select|
|[contracts](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0401_contracts.sql)|id uuid<br>project_id uuid<br>application_id uuid<br>client_id uuid<br>freelancer_id uuid<br>agreed_amount numeric(12, 0)<br>status text<br>client_signed_at timestamptz<br>freelancer_signed_at timestamptz<br>start_date date<br>end_date date<br>created_at timestamptz<br>updated_at timestamptz<br>deleted_at timestamptz<br>client_stamp_url text<br>freelancer_stamp_url text|contracts_select_parties|
|[delivery_results](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0603_delivery_result.sql)|id uuid<br>contract_id uuid<br>project_id uuid<br>client_id uuid<br>freelancer_id uuid<br>result_link text<br>result_memo text<br>created_at timestamptz<br>deleted_at timestamptz|delivery_results_parties_read|
|[design_handoffs](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0710_contract_workspace.sql)|id uuid<br>blueprint_id uuid<br>design_contract_id uuid<br>dev_project_id uuid<br>handoff_url text<br>handoff_note text<br>handed_off_by uuid<br>created_at timestamptz|design_handoffs_party_select|
|[meetings](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0404_meetings_stamps.sql)|id uuid<br>application_id uuid<br>project_id uuid<br>client_id uuid<br>freelancer_id uuid<br>status text<br>meet_at timestamptz<br>note text<br>created_at timestamptz<br>updated_at timestamptz<br>deleted_at timestamptz|meetings_select_parties<br>meetings_insert_parties<br>meetings_update_parties|
|[notifications](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0301_notifications.sql)|id uuid<br>user_id uuid<br>type text<br>title text<br>body text<br>link text<br>read_at timestamptz<br>created_at timestamptz<br>deleted_at timestamptz<br>event_key text|notifications_recipient_read_update<br>notifications_recipient_read|
|[payment_parts](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0503_refund_tax_parts.sql)|id uuid<br>payment_id uuid<br>amount bigint<br>note text<br>created_at timestamptz<br>deleted_at timestamptz|payment_parts_select|
|[payments](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0500_payments.sql)|id uuid<br>contract_id uuid<br>order_id text<br>payment_key text<br>amount bigint<br>fee_amount bigint<br>payout_amount bigint<br>status text<br>approved_at timestamptz<br>paid_out_at timestamptz<br>created_at timestamptz<br>updated_at timestamptz<br>deleted_at timestamptz|payments_select_parties|
|[profile_entries](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0101_profile_entries.sql)|id uuid<br>user_id uuid<br>kind text<br>title text<br>detail text<br>year integer<br>created_at timestamptz<br>deleted_at timestamptz|profile_entries_read<br>profile_entries_insert_own<br>profile_entries_update_own|
|[profiles](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0100_profiles.sql)|id uuid<br>role text<br>name text<br>email text<br>avatar_url text<br>bio text<br>company_name text<br>business_field text<br>website text<br>category text<br>skills text[]<br>career_years integer<br>hourly_rate integer<br>portfolio_url text<br>created_at timestamptz<br>updated_at timestamptz<br>deleted_at timestamptz|profiles_select_public<br>profiles_update_own|
|[project_blueprints](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0700_project_blueprints.sql)|id uuid<br>author_id uuid<br>idea_prompt text<br>launch_pack text<br>title text<br>summary text<br>category text<br>recommended_skills text[]<br>landing_draft jsonb<br>features jsonb<br>total_amount numeric(12, 0)<br>estimated_days integer<br>created_at timestamptz<br>updated_at timestamptz<br>deleted_at timestamptz<br>prd_doc jsonb<br>user_flows jsonb<br>wireframes jsonb<br>ai_reviews jsonb<br>pending_proposals jsonb<br>activity_logs jsonb|project_blueprints_select<br>project_blueprints_insert<br>project_blueprints_update|
|[projects](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0200_projects.sql)|id uuid<br>client_id uuid<br>title text<br>description text<br>category text<br>skills text[]<br>budget bigint<br>recruit_start_at timestamptz<br>recruit_end_at timestamptz<br>status text<br>deleted_at timestamptz<br>created_at timestamptz<br>project_type text<br>client_location text<br>term_role text<br>term_level text<br>career_min integer<br>career_max integer<br>monthly_amount bigint<br>work_location text<br>delivery_requested_at timestamptz<br>launch_pack text<br>pack_stage text<br>blueprint_id uuid<br>completed_at timestamptz|projects_select_public<br>projects_insert_own_client<br>projects_update_own_client|
|[reviews](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0501_reviews.sql)|id uuid<br>contract_id uuid<br>reviewer_id uuid<br>reviewee_id uuid<br>rating integer<br>content text<br>tags text[]<br>created_at timestamptz<br>deleted_at timestamptz|reviews_select_public|
|[saved_filters](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0206_saved_filters.sql)|id uuid<br>user_id uuid<br>name text<br>query text<br>created_at timestamptz<br>deleted_at timestamptz|saved_filters_select_own<br>saved_filters_insert_own|
|[site_nav_highlights](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0760_site_nav_highlights.sql)|menu_key text<br>label text<br>is_highlighted boolean<br>badge_text text<br>theme text<br>sort_order integer<br>updated_at timestamptz|site_nav_highlights_public_read|
|[site_popups](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0740_site_popups.sql)|id uuid<br>title text<br>subtitle text<br>image_url text<br>link_url text<br>cta_label text<br>is_active boolean<br>created_at timestamptz<br>updated_at timestamptz<br>deleted_at timestamptz<br>html_content text|site_popups_public_read|
|[support_messages](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0102_account_support.sql)|id uuid<br>user_id uuid<br>name text<br>email text<br>body text<br>created_at timestamptz<br>deleted_at timestamptz|support_messages_insert|
|[tax_invoice_requests](https://github.com/YelloWriter/workbridge/blob/main/supabase/migrations/0503_refund_tax_parts.sql)|id uuid<br>payment_id uuid<br>requester_id uuid<br>business_name text<br>email text<br>created_at timestamptz<br>deleted_at timestamptz|tax_invoice_select_own|

## Storage 정책과 Realtime

저장소의 storage.objects 관련 정책 목록입니다. 업로드와 조회 권한은 버킷별로 다릅니다.

- avatars_insert_own · insert
- avatars_select_own · select
- avatars_update_own · update
- avatars_delete_own · delete
- stamps_read · select
- stamps_write · insert
- stamps_update · update
- work_reports_party_read · select
- work_reports_freelancer_upload · insert
- work_deliverables_party_read · select
- work_deliverables_freelancer_upload · insert

Realtime 발행 대상은 notifications입니다. 실제 브라우저 수신은 별도 확인이 필요합니다.

## 이전 개발 기록

### WorkBridge

의뢰인과 프리랜서를 안전하게 연결하는 외주 매칭 플랫폼 MVP (Next.js + Supabase + Vercel).

- 디자인 화면·로고·색상·다운로드: [디자인 에셋 보기](docs/design/assets/README.md)
- 팀 운영 규칙·담당 영역·DB 약속: [docs/TEAM.md](docs/TEAM.md)
- 환경 변수 목록: [.env.example](.env.example)
- 배포 주소와 시연 계정: [docs/setup.md](docs/setup.md)

> **GitHub `main` 푸시 권한 안내 (모든 작업자·에이전트 공용)**
> `YelloWriter/workbridge` 저장소의 `main` 브랜치는 보호 규칙(Branch Protection / Ruleset)이 해제되어 있으며, 등록된 모든 협업자(`YelloWriter`, `byeolthree`, `leehyering01-spec`) 및 각 작업자 권한으로 작업하는 모든 에이전트가 **`main` 브랜치에 직접 푸시(push)**할 수 있습니다. 작업 전 `git pull origin main`으로 최신본을 맞춘 뒤 푸시하세요.

## 실행 방법

```bash
npm install
cp .env.example .env.local   # 값 채우기
npm run dev                   # http://localhost:3000
```

화면을 돌리려면 창고 주소와 공개 키를 `.env.local`에 넣습니다. 키를 이 문서, GitHub, 단톡방에 붙여 넣지 마세요. 넣는 칸 이름은 [docs/setup.md](docs/setup.md)에 있습니다.

## 2026년 12월 4일 진행상황 요약 (한국시간)

- **팀 구성**: `nblcodes`와 `naefficial`을 GitHub 저장소와 Supabase 조직에서 제외해 현재 3명(`YelloWriter`, `byeolthree`, `leehyering01-spec`)이 이어갑니다.
- **화면·기능 구현**: `main` 기준으로 로그인·프로필·계정 지원·관리 콘솔, 홈(영상 히어로·AI 챗봇)·프로젝트 등록/탐색, 지원·지원 요청·알림·자동 마감, AI 견적·미팅·계약·서명·도장, 테스트 결제·정산·환불·세금계산서·리뷰, 거래 흐름 보완 7가지까지 모두 반영됐습니다. 열린 이슈와 PR은 없습니다.
- **공용 창고(DB) 반영**: 미실행 상태였던 `0102`, `0103`, `0104`, `0404`, `0503`, `0600`을 순서대로 실행해, 저장소(`0100`~`0600`) 기준 DB 반영을 마쳤습니다.
- **QA 시연 계정**: 팀원 3명마다 의뢰인·프리랜서·관리자 1개씩 총 9개(`client.qa1~3@mailinator.com`, `freelancer.qa1~3@mailinator.com`, `admin.qa1~3@mailinator.com`)를 공용 창고에 생성했습니다. 비밀번호는 저장소에 적지 않고 팀 내에서 별도 공유합니다.
- **다음 단계 (유저 플로우·QA 3묶음 분담)**: [docs/sprints/2026-12-04-userflow-qa-split.md](docs/sprints/2026-12-04-userflow-qa-split.md)
  - **묶음 A**: 가입·프로필·계정·홈·프로젝트 등록/찾기 (예전 1·2번)
  - **묶음 B**: 지원·선정·알림·미팅·AI 견적·계약 서명 (예전 3·4번)
  - **묶음 C**: 결제·납품·기간 연장/취소·환불/세금계산서·리뷰·관리 화면 (예전 5번+관리자)

## 2026년 12월 1일 확인 (한국시간)

배포 사이트 https://workbridge-tom-f7d5.vercel.app 는 다시 열렸습니다. 홈에 모집 중인 "쇼핑몰 상품 목록"과 "매장 예약 앱"이 보입니다. 시연 문서의 세 번째 글인 "판매 수치 대시보드"는 그 홈 화면에는 보이지 않았습니다.

공용 창고 주소는 그대로 `https://tztgirorrcahhrrqrain.supabase.co` 입니다. 오전에는 무료 조직에서 일주일 활동이 없어 일시정지되어 홈이 서버 오류였습니다. 같은 날 다시 켜서 복구했고, 대시보드 상태는 Healthy입니다. 환경 변수는 바꾸지 않았습니다.

그 다음 `workbridge` 프로젝트만 들어 있는 무료 조직으로 옮겼습니다. 조직 구독료는 0원입니다. 프로 조직으로 바꾸지 않았습니다. 프로젝트 주소와 Vercel에 저장된 주소는 그대로입니다.

### 공용 창고가 어느 조직에 있나

| 조직 | 요금 | 들어 있는 프로젝트 |
| --- | --- | --- |
| `workbridge` | 무료 | `workbridge` (`tztgirorrcahhrrqrain`) 만 |

공용 창고 대시보드: https://supabase.com/dashboard/project/tztgirorrcahhrrqrain

팀 화면: https://supabase.com/dashboard/org/rrjicougxfxecmiligdy/team

무료 조직에서는 프로젝트 하나만 골라 권한을 줄 수 없습니다. 그래서 `workbridge`만 있는 조직을 만들고, 그 조직의 Developer로 초대했습니다. Developer는 표, SQL, 로그인 사용자를 다룰 수 있고, 조직 설정, 프로젝트 삭제, 다른 사람 초대는 못 합니다. 초대 메일은 24시간 안에 수락해야 합니다.

2026년 12월 4일에 확인한 멤버입니다. 수락하지 않고 초대가 만료된 `nblcodes`(`kiybigs@gmail.com`)와 `naefficial`(`naefficial@naver.com`)은 같은 날 초대를 취소해 프로젝트에서 뺐습니다.

| GitHub | 이메일 | 역할 | 상태 |
| --- | --- | --- | --- |
| `YelloWriter` | `tidlstidl@gmail.com` | Owner | 본인 계정 |
| `byeolthree` | `chongaaa19@gmail.com` | Developer | 수락함 |
| `leehyering01-spec` | `leehyering01@gmail.com` | Developer | 수락함 |

이 무료 조직의 멤버 변경은 대시보드에 로그인한 화면에서 합니다.

### 배포

| 항목 | 값 |
| --- | --- |
| 사이트 | https://workbridge-tom-f7d5.vercel.app |
| Vercel 팀 | `tom-f7d5` |
| 프로덕션 브랜치 | `main` |
| 마지막 확인 | 2026년 12월 1일 오전. 창고가 복구된 뒤 홈 목록이 다시 보임. 환경 변수는 그대로 |
| 미리보기 보호 | 미리보기 주소만 로그인 필요. 위 사이트 주소는 공개 |

최근 7일 런타임 오류는 두 종류입니다. "프로젝트 목록을 불러오지 못했습니다"가 홈과 `/projects`에서 11번, "회원 상태를 확인하지 못했습니다"가 `/me/applications`에서 11월 26일에 3번입니다. 둘 다 창고 조회가 실패할 때 나오는 문구입니다.

Vercel 팀 멤버는 소유자 한 명입니다. `tidlstidl-5646` (GitHub `YelloWriter`, 메일 `tidlstidl@gmail.com`). 다른 팀원 계정은 이 팀에 없습니다.

### GitHub 권한

저장소 `YelloWriter/workbridge` 에 직접 초대된 사람입니다. `main` 브랜치 보호 규칙 및 Ruleset은 없으며, 아래 모든 작업자(및 각 작업자 권한으로 동작하는 에이전트)에게 **`main` 브랜치 직접 푸시 권한(`push: true`)**이 부여되어 있습니다.

| GitHub 계정 | 권한 | `main` 푸시 |
| --- | --- | --- |
| `YelloWriter` (JiEun) | 관리자 (`admin`) | 가능 |
| `byeolthree` | 쓰기 (`write`) | 가능 |
| `leehyering01-spec` | 쓰기 (`write`) | 가능 |

### 브랜치

2026년 12월 1일 오전에 `main`과 담당 브랜치를 다시 비교했습니다. 1번부터 5번 브랜치 모두 `main`보다 앞에 있는 커밋이 없습니다. 2번의 검색 대상, 지원 적은 순, 외주·기간제, 저장한 필터, 비슷한 프로젝트는 이미 `main`에 있습니다. 열린 풀 리퀘스트는 없었습니다.

`main`에 이미 있는 화면은 로그인·프로필·파트너, 프로젝트 등록과 탐색, 지원·알림, AI 견적·계약·서명, 결제·리뷰입니다. 2번이 추가한 화면은 `/projects/similar` 입니다.

## DB 파일

데이터베이스는 회원, 프로젝트, 지원, 계약, 결제가 저장되는 공용 창고입니다. SQL 파일은 표 만들기 지시서입니다. 파일 내용을 사람이 고치지 말고, 통째로 복사해서 실행합니다.

아래 "실행 기록"은 문서에 남은 실행과, 2026년 12월 1일 2번이 공용 창고에서 직접 실행한 기록을 나눈 것입니다. 2번은 오전에 `0204`부터 `0207`까지 파일 그대로 실행했고 네 개 모두 성공했다고 적었습니다. 홈에 프로젝트 두 개가 보입니다. 이미 성공한 파일은 다시 Run 하지 마세요.

| 순서 | 파일 | 생기는 것 | 실행 기록 |
| --- | --- | --- | --- |
| 1 | `supabase/migrations/0100_profiles.sql` | 회원 프로필, 가입 시 프로필 생성, 사진 보관함 `avatars` | 2026-11-24에 실행됨. 다시 실행하지 않음 |
| 2 | `supabase/migrations/0101_profile_entries.sql` | 학력·자격·수상·작품 | 2026-12-01 실행 완료 (12-04 조회로 존재 확인) |
| 3 | `supabase/migrations/0102_account_support.sql` ~ `0104_admin_role.sql` | 탈퇴 확인·고객센터·탈퇴 잠금·관리자 역할 | 2026-12-04 실행 완료 |
| 4 | `supabase/migrations/0200_projects.sql` | 프로젝트 | 2026-11-24에 실행됨 |
| 5 | `supabase/migrations/0201_bookmarks.sql` | 북마크 | 2026-11-24에 실행됨 |
| 6 | `supabase/migrations/0202_project_search.sql` | 목록 검색 함수 | 2026-12-01 홈 목록이 이 검색으로 응답함 |
| 7 | `supabase/migrations/0203_project_status_guard.sql` | 상태 변경 제한 | 저장소에만 확인 |
| 8 | `supabase/migrations/0204_project_types.sql` | 외주·기간제와 근무 조건 | 2026-12-01 오전, 2번이 공용 창고에서 실행 성공 |
| 9 | `supabase/migrations/0205_project_search_v2.sql` | 검색 대상·지원 적은 순 | 2026-12-01 오전, 2번이 실행 성공 |
| 10 | `supabase/migrations/0206_saved_filters.sql` | 저장한 필터 | 2026-12-01 오전, 2번이 실행 성공 |
| 11 | `supabase/migrations/0207_similar_projects.sql` | 비슷한 프로젝트 함수 | 2026-12-01 오전, 2번이 실행 성공 |
| 12 | `supabase/migrations/0300_applications.sql` 부터 `0303_profile_completion.sql` | 지원·알림·권한 | 저장소에만 확인 |
| 13 | `supabase/migrations/0304_application_requests.sql` ~ `0307_recruitment_cron.sql` | 지원 요청·마감·접근·DB 예약 | 2026-12-01 실행 완료 (12-04 조회로 존재 확인) |
| 14 | `supabase/migrations/0400_ai_estimates.sql` 부터 `0403_contract_agreement.sql` | 견적·계약·금액 합의 | 저장소에만 확인 |
| 15 | `supabase/migrations/0404_meetings_stamps.sql` | 미팅·계약서 도장 | 2026-12-04 실행 완료 |
| 16 | `supabase/migrations/0500_payments.sql` 부터 `0502_payment_sync.sql` | 결제·리뷰·결제 동기화 | 12-04 조회로 `sync_payment_from_toss` 확인 |
| 17 | `supabase/migrations/0503_refund_tax_parts.sql` | 환불·세금계산서·부분 정산 | 2026-12-04 실행 완료 |
| 18 | `supabase/migrations/0600_deal_flow.sql` | 거래 흐름 보완 7가지 | 2026-12-04 실행 완료 |

번호 구간은 담당과 같습니다. `0100`~`0199`는 1번, `0200`~`0299`는 2번, `0300`~`0399`는 3번, `0400`~`0499`는 4번, `0500`~`0599`는 5번입니다. `0201`을 `0200`보다 먼저 실행하면 실패합니다.

`0204`~`0207`이 없어도 2번 화면은 예전 검색으로 돌아갑니다. 창고가 다시 일시정지되면 목록 화면은 서버 오류로 끝납니다.

### 파일 하나 실행하는 방법

1. 브라우저에서 SQL을 붙여 넣는 화면을 엽니다. https://supabase.com/dashboard/project/tztgirorrcahhrrqrain/sql/new
2. GitHub에서 실행할 파일을 엽니다. 맨 위 설명부터 맨 마지막 줄까지 통째로 복사합니다.
3. 빈 칸에 붙여 넣습니다. 예전에 적어 둔 글이 있으면 지우고 이번 파일만 남깁니다.
4. 오른쪽 아래 **Run**을 누릅니다. 키보드라면 Ctrl+Enter (맥은 Command+Enter)입니다.
5. 아래에 초록색 **Success**가 보이면 다음 번호로 넘어가 새 쿼리 화면에서 같은 일을 반복합니다.

### 이렇게 하면 안 됩니다

- 성공한 파일을 또 실행하지 않습니다. `already exists` 같은 글이 나오면, 그 표는 이미 있는 것입니다. 다음 번호로 가면 됩니다. `0204`~`0207`은 다시 실행해도 같은 결과가 되도록 적어 두었습니다.
- 에러가 났다고 문장을 직접 고쳐서 다시 실행하지 않습니다. 앞부분만 만들어지고 보안 규칙은 빠질 수 있습니다.
- 에러 글을 그대로 복사해서 그 파일 담당자에게 보냅니다.
- 여러 파일을 한 칸에 이어 붙이지 않습니다. 파일 하나, Run 한 번입니다.

창고를 새로 만들 때의 순서와 로그인 주소 설정은 [docs/setup.md](docs/setup.md)에 있습니다. 새 프로젝트를 만들기 전에 팀과 창고 이름을 먼저 정합니다. 상태값 이름과 표 이름은 [docs/TEAM.md](docs/TEAM.md) 2장을 그대로 씁니다.
