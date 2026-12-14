# 빌드업 · 서버 인터페이스 명세서

2026.12.14  ·  v1.1  ·  [GitHub main](https://github.com/YelloWriter/workbridge/tree/main)

## 인증과 프로젝트 탐색

### 호출 방식

기본 주소는 https://bildup.site 입니다. Route Handler는 경로와 메서드로 호출합니다. Server Action은 Next.js 폼 또는 컴포넌트에서 호출하며 사용자 세션과 DB 권한을 적용합니다.
[원본 보기](https://github.com/YelloWriter/workbridge/tree/main/src/app)

### GET /auth/callback

OAuth 제공자가 돌려준 code와 선택값 next를 받습니다. 세션 교환 후 탈퇴 여부를 검사하고 안전한 내부 경로로 이동합니다. 인증 실패 시 /login?error=google로 보냅니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/auth/callback/route.ts)

### POST /api/ai/home-search

공개 검색입니다. JSON으로 text(2자 이상)와 선택 항목 history를 받습니다. 검색 결과와 추천 정보를 reply, projects, freelancers, href 등으로 반환합니다. 짧은 입력은 400입니다. AI 호출이 발생할 수 있습니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/api/ai/home-search/route.ts)

### signUp

비로그인 사용자가 email, password, confirm, next를 보냅니다. 가입 후 세션이 있으면 후속 경로로 이동하고, 확인이 필요하거나 실패하면 message를 반환합니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/(auth)/actions.ts)

### signIn

email, password, next를 받아 비밀번호 로그인을 시도합니다. 성공하면 세션을 만들고 프로필에 따라 이동합니다. 실패 시 message를 표시합니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/(auth)/actions.ts)

### generateBlueprintAction

로그인 후 idea(5~500자), launch_pack, device_env로 기획안을 생성합니다. project_blueprints에 저장하고 /studio/{id}로 이동합니다. 입력·생성·저장 실패 시 error를 반환합니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/studio/actions.ts)

## 지원부터 계약 서명까지

### submitApplication

프리랜서가 projectId와 cover_letter, proposed_amount, proposed_days를 보냅니다. 지원을 저장한 뒤 /me/applications로 이동합니다. 필수 정보 누락이나 지원 불가 시 오류를 표시합니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/projects/[id]/apply/actions.ts)

### agreeToAmount

계약 당사자가 application_id를 보냅니다. agree_contract_amount RPC가 권한과 진행 상태를 확인해 합의를 기록합니다. 성공하면 계약 상세로 이동하고 실패하면 error를 반환합니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/contracts/actions.ts)

### signContract

계약 당사자가 contract_id와 confirm=on을 보냅니다. sign_contract RPC로 서명을 기록하고 계약 상세로 돌아갑니다. 확인 누락 또는 저장 실패 시 error를 반환합니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/contracts/actions.ts)

### GET /api/contracts/[id]/logs

계약 참여자만 UUID로 조회합니다. format=json이면 JSON, 그 외에는 Markdown 기록을 내려받습니다. 잘못된 ID 400, 미인증 401, 권한 없음 403, 보관 기한 경과 410입니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/api/contracts/[id]/logs/route.ts)

### POST /api/contracts/[id]/stamp-presign

계약 참여자가 contentType과 fileSize를 보냅니다. PNG, JPEG, WebP에 최대 2MB를 허용합니다. Storage 업로드용 path, token, signedUrl, publicUrl을 반환합니다. 실패 코드는 400, 401, 403, 500입니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/api/contracts/[id]/stamp-presign/route.ts)

## 테스트 결제와 정산

### startPayment

의뢰인이 contractId를 보냅니다. start_payment RPC로 결제 절차를 시작합니다. 반환값은 error이며 성공 시 null입니다. 이 단계에서 PG 승인이 완료되지는 않습니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/payments/actions.ts)

### POST /api/payments/confirm

로그인한 의뢰인의 orderId, paymentKey, amount를 받습니다. 주문 금액을 DB와 대조하고 테스트 PG 승인 후 mark_payment_paid로 반영합니다. 성공 200, 입력 또는 승인 실패 400이며 ok와 오류 정보를 반환합니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/api/payments/confirm/route.ts)

### POST /api/payments/webhook

외부 이벤트의 data 안에 orderId, paymentKey, totalAmount를 받습니다. 필수값 누락은 400, status가 있고 DONE이 아니면 200과 ignored를 반환합니다. 금액과 PG 결과를 확인한 뒤 sync_payment_from_toss를 실행합니다. 성공 200, 충돌 409입니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/api/payments/webhook/route.ts)

### 결제 검증의 범위

테스트 키 제한과 일반 승인 응답의 totalAmount 비교를 확인했습니다. 이미 처리된 주문과 웹훅은 서버가 PG의 주문 조회 API로 확인합니다. 신규 반영에는 주문 번호, 결제 키, 원화 금액, DONE 상태가 일치해야 합니다. 이미 저장된 동일 결제는 중복 처리하지 않습니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/components/payments/confirm.ts)

### requestDelivery

프리랜서가 contractId와 선택 항목 detail(link, memo)을 전달합니다. 완료 보고를 요청합니다. error 및 detailSaved로 결과를 구분합니다. 구형 RPC로 대체하면 상세 정보는 저장되지 않습니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/payments/actions.ts)

### approveDelivery

의뢰인이 contractId를 보냅니다. approve_delivery RPC로 납품을 승인하고 정산 상태를 갱신합니다. 성공 시 error가 null이며 실패 시 사유를 표시합니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/payments/actions.ts)

## 리뷰와 예약 작업

### createReview

완료된 거래 참여자가 contractId, rating, content, tags를 보냅니다. create_review RPC로 등록하고 리뷰 화면을 다시 불러옵니다. 이미 작성했거나 프로젝트가 미완료이면 error를 반환합니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/reviews/actions.ts)

### GET /api/cron/project-status

Authorization 헤더의 Bearer CRON_SECRET을 확인합니다. 서비스 역할로 close_due_projects와 approve_due_deliveries를 실행해 모집 마감과 기한이 지난 납품을 처리합니다. 처리 결과는 JSON입니다. 인증 실패 401, 실행 오류 500입니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/api/cron/project-status/route.ts)

### GET /api/cron/workspace-retention

동일한 예약 작업 인증을 적용합니다. 보관 기한에 따라 보고서와 납품 파일을 정리하고 알림을 처리합니다. 처리 결과는 JSON입니다. 인증 실패 401, 실행 오류 500입니다.
[원본 보기](https://github.com/YelloWriter/workbridge/blob/main/src/app/api/cron/workspace-retention/route.ts)

### 검증 경계

배포 환경에서 인증 코드가 없는 콜백의 이동과 인증 없는 예약 요청의 거절을 확인했습니다. 데이터 삭제나 거래가 발생하는 작업은 운영 환경에서 실행하지 않았습니다. 각 항목의 원본 링크는 main의 구현을 가리킵니다.
[원본 보기](https://github.com/YelloWriter/workbridge/tree/main)
