# WorkBridge

의뢰인과 프리랜서를 안전하게 연결하는 외주 매칭 플랫폼 MVP (Next.js + Supabase + Vercel).

- 팀 운영 규칙·담당 영역·DB 약속: [docs/TEAM.md](docs/TEAM.md)
- 환경 변수 목록: [.env.example](.env.example)
- 배포 주소와 시연 계정: [docs/setup.md](docs/setup.md)

## 실행 방법

```bash
npm install
cp .env.example .env.local   # 값 채우기
npm run dev                   # http://localhost:3000
```

화면을 돌리려면 창고 주소와 공개 키를 `.env.local`에 넣습니다. 키를 이 문서, GitHub, 단톡방에 붙여 넣지 마세요. 넣는 칸 이름은 [docs/setup.md](docs/setup.md)에 있습니다.

## 2026년 12월 1일 확인 (한국시간)

배포 사이트 https://workbridge-tom-f7d5.vercel.app 는 다시 열렸습니다. 홈에 모집 중인 "쇼핑몰 상품 목록"과 "매장 예약 앱"이 보입니다. 시연 문서의 세 번째 글인 "판매 수치 대시보드"는 그 홈 화면에는 보이지 않았습니다.

공용 창고 주소는 그대로 `https://tztgirorrcahhrrqrain.supabase.co` 입니다. 오전에는 무료 조직에서 일주일 활동이 없어 일시정지되어 홈이 서버 오류였습니다. 같은 날 다시 켜서 복구했고, 대시보드 상태는 Healthy입니다. 환경 변수는 바꾸지 않았습니다.

그 다음 `workbridge` 프로젝트만 들어 있는 무료 조직으로 옮겼습니다. 조직 구독료는 0원입니다. 프로 조직으로 바꾸지 않았습니다. 프로젝트 주소와 Vercel에 저장된 주소는 그대로입니다.

### 공용 창고가 어느 조직에 있나

| 조직 | 요금 | 들어 있는 프로젝트 |
| --- | --- | --- |
| `workbridge` | 무료 | `workbridge` (`tztgirorrcahhrrqrain`) 만 |
| YelloWriter's Free Org | 무료 | `carebrief-org-preview-test` 만. `workbridge`는 여기로 옮긴 뒤 빠짐 |
| YelloWriter's Org | 프로 | `carebrief-mobile-otp-test` 만. 워크브릿지 팀원을 여기 초대하지 않음 |

공용 창고 대시보드: https://supabase.com/dashboard/project/tztgirorrcahhrrqrain

팀 화면: https://supabase.com/dashboard/org/rrjicougxfxecmiligdy/team

무료 조직에서는 프로젝트 하나만 골라 권한을 줄 수 없습니다. 그래서 `workbridge`만 있는 조직을 만들고, 그 조직의 Developer로 초대했습니다. Developer는 표, SQL, 로그인 사용자를 다룰 수 있고, 조직 설정, 프로젝트 삭제, 다른 사람 초대는 못 합니다. 초대 메일은 24시간 안에 수락해야 합니다.

2026년 12월 1일 오전에 확인한 멤버입니다.

| GitHub | 이메일 | 역할 | 상태 |
| --- | --- | --- | --- |
| `YelloWriter` | `tidlstidl@gmail.com` | Owner | 본인 계정 |
| `nblcodes` | `kiybigs@gmail.com` | Developer | 초대 메일을 보낸 상태. 아직 수락 전 |
| `byeolthree` | `chongaaa19@gmail.com` | Developer | 초대 메일을 보낸 상태. 아직 수락 전 |
| `leehyering01-spec` | `leehyering01@gmail.com` | Developer | 초대 메일을 보낸 상태. 아직 수락 전 |
| `naefficial` | `naefficial@naver.com` | 아직 없음 | 로그인 세션이 끊겨 초대를 보내지 못함 |

커서에 연결된 Supabase 계정에는 프로 조직만 보여서, 이 무료 조직의 멤버 변경은 대시보드에 로그인한 화면에서 합니다.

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

저장소 `YelloWriter/workbridge` 에 직접 초대된 사람입니다. 열린 풀 리퀘스트는 없었습니다.

| GitHub 계정 | 권한 |
| --- | --- |
| `YelloWriter` (JiEun) | 관리자. 읽고 쓰고 설정을 바꿉니다 |
| `nblcodes` | 쓰기. 브랜치에 올리고 풀 리퀘스트를 만듭니다 |
| `byeolthree` | 쓰기 |
| `naefficial` | 쓰기 |
| `leehyering01-spec` | 쓰기 |

### 브랜치

2026년 12월 1일 오전에 `main`과 담당 브랜치를 다시 비교했습니다. 1번부터 5번 브랜치 모두 `main`보다 앞에 있는 커밋이 없습니다. 2번의 검색 대상, 지원 적은 순, 외주·기간제, 저장한 필터, 비슷한 프로젝트는 이미 `main`에 있습니다. 열린 풀 리퀘스트는 없었습니다.

`main`에 이미 있는 화면은 로그인·프로필·파트너, 프로젝트 등록과 탐색, 지원·알림, AI 견적·계약·서명, 결제·리뷰입니다. 2번이 추가한 화면은 `/projects/similar` 입니다.

## DB 파일

데이터베이스는 회원, 프로젝트, 지원, 계약, 결제가 저장되는 공용 창고입니다. SQL 파일은 표 만들기 지시서입니다. 파일 내용을 사람이 고치지 말고, 통째로 복사해서 실행합니다.

아래 "실행 기록"은 문서에 남은 실행과, 2026년 12월 1일 대시보드에 보인 마지막 마이그레이션을 나눈 것입니다. 대시보드의 마지막 마이그레이션은 `0502_payment_sync`입니다. 홈에 프로젝트 두 개가 보이므로 프로젝트 표와 목록 검색은 응답합니다. `0204`~`0207`은 그 목록보다 뒤에 저장소에 합쳐졌고, 대시보드 마지막 이름이 `0502`라서 창고에 들어갔는지는 아직 모릅니다. 이미 성공한 파일은 다시 Run 하지 마세요.

| 순서 | 파일 | 생기는 것 | 실행 기록 |
| --- | --- | --- | --- |
| 1 | `supabase/migrations/0100_profiles.sql` | 회원 프로필, 가입 시 프로필 생성, 사진 보관함 `avatars` | 2026-11-24에 실행됨. 다시 실행하지 않음 |
| 2 | `supabase/migrations/0101_profile_entries.sql` | 학력·자격·수상·작품 | 2026-11-30에 권한 거절로 실행하지 못함 |
| 3 | `supabase/migrations/0200_projects.sql` | 프로젝트 | 2026-11-24에 실행됨 |
| 4 | `supabase/migrations/0201_bookmarks.sql` | 북마크 | 2026-11-24에 실행됨 |
| 5 | `supabase/migrations/0202_project_search.sql` | 목록 검색 함수 | 2026-12-01 홈 목록이 이 검색으로 응답함 |
| 6 | `supabase/migrations/0203_project_status_guard.sql` | 상태 변경 제한 | 저장소에만 확인 |
| 7 | `supabase/migrations/0204_project_types.sql` | 외주·기간제와 근무 조건 | 2026-12-01에 저장소로 합침. 창고에는 아직 |
| 8 | `supabase/migrations/0205_project_search_v2.sql` | 검색 대상·지원 적은 순 | 창고에는 아직 |
| 9 | `supabase/migrations/0206_saved_filters.sql` | 저장한 필터 | 창고에는 아직 |
| 10 | `supabase/migrations/0207_similar_projects.sql` | 비슷한 프로젝트 함수 | 창고에는 아직 |
| 11 | `supabase/migrations/0300_applications.sql` 부터 `0303_profile_completion.sql` | 지원·알림·권한 | 저장소에만 확인 |
| 12 | `supabase/migrations/0304_application_requests.sql` | 의뢰인의 지원 요청 | 2026-11-30에 권한 거절로 실행하지 못함 |
| 13 | `supabase/migrations/0305_close_due_projects.sql` | 마감 시각이 지나면 모집 닫기 | 2026-11-30에 권한 거절로 실행하지 못함 |
| 14 | `supabase/migrations/0400_ai_estimates.sql` 부터 `0403_contract_agreement.sql` | 견적·계약·금액 합의 | 저장소에만 확인 |
| 15 | `supabase/migrations/0500_payments.sql` 부터 `0502_payment_sync.sql` | 결제·리뷰·결제 동기화 | 대시보드 마지막 마이그레이션이 `0502_payment_sync` |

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
