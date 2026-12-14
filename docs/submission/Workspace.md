# 빌드업 | 프로젝트 관리

[팀별 담당 영역](https://github.com/YelloWriter/workbridge/blob/main/docs/TEAM.md) · [스프린트 기록](https://github.com/YelloWriter/workbridge/tree/main/docs/sprints) · [이슈](https://github.com/YelloWriter/workbridge/issues) · [병합 내역](https://github.com/YelloWriter/workbridge/pulls?q=is%3Apr+is%3Amerged) · [QA](https://github.com/YelloWriter/workbridge/tree/main/docs/qa)

2026.12.14 제출용으로 GitHub 기록을 재구성했습니다. 기간은 작업이 겹친 구간을 포함합니다. 아래 표는 12월 14일 작업 스냅샷입니다.

## 스프린트 계획과 결과

|기간|목표와 담당 영역|완료 기준과 기록|
|---|---|---|
|11.23~11.27|인증과 프로젝트, 지원·알림, 계약, 결제 담당이 데이터 구조와 권한 정의|[지원자와 의뢰인의 권한 분리 확인](https://github.com/YelloWriter/workbridge/blob/main/docs/sprints/2026-11-24-3-final.md)|
|12.01~12.08|역할별 사용자 흐름을 나누고 가입부터 리뷰까지 검증|[QA 분담](https://github.com/YelloWriter/workbridge/blob/main/docs/sprints/2026-12-04-userflow-qa-split.md) · [시나리오 결과](https://github.com/YelloWriter/workbridge/blob/main/docs/qa/2026-12-08-client-checklist-result.md)|
|12.11~12.14|AI 기획, 빌더 탐색, 브랜드와 홈 화면 마감|[스튜디오 모션과 빌더 목업 병합](https://github.com/YelloWriter/workbridge/pull/126) · [스튜디오](https://bildup.site/studio)|

## 칸반 · 제출 점검 시점

|대기|검증 필요|완료|
|---|---|---|
|공개 시연 계정 권한 정리|신규 도메인의 OAuth 복귀|[프로젝트와 지원](https://github.com/YelloWriter/workbridge/tree/main/src/app/projects)|
|기존 시연 계정 세션 종료|두 계정의 RLS, 파일, 알림 검증|[서명과 계약](https://github.com/YelloWriter/workbridge/tree/main/src/app/contracts)|
|실기기 브라우저별 점검|테스트 PG 승인 및 웹훅 재전송|[AI 스튜디오](https://github.com/YelloWriter/workbridge/tree/main/src/app/studio)|

## 회고 1 · 지원과 알림

[11월 24일 기록](https://github.com/YelloWriter/workbridge/blob/main/docs/sprints/2026-11-24-3-final.md)에서 지원 수락과 나머지 지원의 자동 거절, 알림 읽음 상태를 한 흐름으로 검증했습니다. 임시 DB 덕분에 역할별 예외를 반복 확인할 수 있었습니다. 다만 호스팅 환경의 연결 복구까지 같은 결과를 보장할 수 없습니다. 다음 시연에서는 두 브라우저로 접속해 재연결 후 알림 중복과 누락을 확인합니다.

## 회고 2 · 역할별 시연과 화면 개선

[12월 QA](https://github.com/YelloWriter/workbridge/tree/main/docs/qa)와 [최종 병합](https://github.com/YelloWriter/workbridge/pull/126)을 바탕으로 정리한 사후 회고입니다. 팀 회의록으로 확인된 내용은 아닙니다. 의뢰인과 프리랜서 경로를 나누니 프로필 작성 후 원래 화면으로 복귀하는 지점을 따로 점검할 수 있었습니다. 이후 제품 화면이 바뀌면서 로그인 기본 경로와 테스트 기대값이 달라졌습니다. 두 역할의 홈 이동과 지원 화면 복귀를 회귀 검사로 확인했습니다. 다음에는 경로를 바꿀 때 역할별 진입 테스트와 시연 캡처를 함께 갱신합니다.
