# 관리자 세부 명세서

기능 범위는 `docs/specs/admin.md`입니다. 상태값 이름은 `docs/TEAM.md`를 그대로 씁니다.

## 1. 입장

`src/lib/admin.ts`의 `requireAdmin`이 로그인 사용자 `profiles.role`을 봅니다. 프로필 역할이 아직 `admin`으로 저장되지 않아도, 로그인 표시의 역할이 `admin`이면 같은 문으로 들어갑니다. 그 표시는 사용자가 스스로 바꿀 수 없습니다. `admin`이 아니면 목록 쿼리를 하지 않습니다. 탈퇴한 계정(`profile_is_withdrawn`이 참)도 막습니다.

역할 제약은 `supabase/migrations/0104_admin_role.sql`에서 `client`, `freelancer`, `admin`을 허용합니다. 이 파일 전에 역할을 `admin`으로 저장하면 데이터베이스가 거절합니다.

조회와 수정은 서버의 `SUPABASE_SERVICE_ROLE_KEY`로만 합니다. 브라우저 코드에 이 키를 넣지 않습니다.

## 2. 표와 파일

목록과 수정 화면은 `src/app/admin/tables/[table]/page.tsx`, `src/app/admin/tables/[table]/[id]/page.tsx`입니다. 허용 표와 고칠 수 있는 칸은 `src/lib/admin-tables.ts`에만 적습니다. 주소에 다른 표 이름을 넣으면 없는 화면으로 처리합니다.

저장과 삭제는 `src/app/admin/actions.ts`입니다. 카탈로그에 없는 칸은 무시합니다.

## 3. 칸

회원 `profiles`에서 이메일과 아이디는 읽기 전용입니다. 역할, 이름, 소개, 회사, 업종, 웹사이트, 분야, 기술, 경력, 시간당 금액, 포트폴리오를 고칩니다. 기술은 쉼표로 구분해 저장하면 글자 배열이 됩니다.

프로젝트 `projects`의 상태는 `scheduled`, `recruiting`, `closed`, `contract_pending`, `in_progress`, `delivered`, `completed`, `cancelled`만 됩니다.

지원 `applications`의 상태는 `pending`, `accepted`, `rejected`입니다. 거절이면 거절 이유는 `manual`, `auto`, `closed`, `negotiation_failed` 중 하나입니다. 거절이 아니면 거절 이유는 비웁니다.

계약 `contracts`의 상태는 `negotiating`, `signing`, `signed`, `cancelled`입니다. 결제 `payments`의 상태는 `ready`, `paid`, `paid_out`, `failed`, `refunded`입니다. 미팅 `meetings`의 상태는 `scheduled`, `discussing`, `failed`입니다.

알림 `type`은 지금 표에 허용된 값만 고릅니다. 링크는 `/`로 시작하는 우리 경로만 저장합니다.

## 4. 삭제

`deleted_at`이 있는 표는 삭제 버튼이 지금 시각을 넣고, 되돌리기 버튼이 그 칸을 비웁니다. `bookmarks`는 그 칸이 없어서 `user_id`와 `project_id`가 같은 줄만 지웁니다.

## 5. 예전 주소

`/admin/support`, `/admin/tax-invoices`, `/admin/refunds`는 새 목록으로 보냅니다. 환불은 결제 목록에서 상태가 `refunded`인 것만 거릅니다.

## 6. 확인

- 로그인하지 않으면 `/login?next=/admin`으로 갑니다.
- 의뢰인, 프리랜서 계정은 "관리자 계정이 아닙니다"를 봅니다.
- 관리자 계정은 여덟 묶음 목록이 열리고, 한 건을 고친 뒤 다시 열면 그 값이 남아 있습니다.
- `npm run build`가 성공해야 원격에 올립니다.
