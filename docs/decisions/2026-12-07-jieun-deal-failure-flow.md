# 2026-12-07: 지은 담당 2.3 거래 실패 시나리오 작업 시작 및 정책 정리

2.1 의뢰인(샛별), 2.2 프리랜서(혜리), 2.3 거래 실패(지은) 분담에 따라 최신 `main` (`d26293e`)에서 별도 브랜치 `feat/jieun-deal-failure-flow`를 생성하고, 현재 코드베이스를 읽은 뒤 2.3 유저 플로우를 `docs/specs/2.3-deal-failure-flow.md`에 정리했다.

## 코드 리딩으로 확인한 결정 필요 사항

기존 `0600_deal_flow.sql`(2026-12-03 거래 흐름 일곱 가지) 반영분과 2.3 요구사항 사이에 아래 두 가지 차이가 있어, 구현 단계에서 2.3 시나리오 기준으로 맞출지 팀 확인이 필요하다.

1. **지원자 수락 시 나머지 지원자 자동 거절 복원 여부**
   - 2.3 요구사항: 의뢰인이 다른 지원자를 수락하면 본 지원자는 자동 거절(`auto`)되고 `/me/applications`에 결과가 남는다.
   - 현재 코드(`0600_deal_flow.sql`): 다른 지원자를 거절하지 않고 `pending`으로 유지한다.
   - 방향: 2.3 시나리오 기준에 맞춰 `accept_application`에서 나머지 `pending` 지원서를 `reject_reason = 'auto'`로 자동 거절하고 `application_auto_rejected` 알림을 발송하는 방향으로 정리한다.
2. **프로젝트 취소 가능 단계 제한 여부**
   - 2.3 요구사항: 계약 체결 이전 단계에서만 취소가 가능하며, 계약 체결 이후 단계에서는 정상 완료 또는 환불 흐름을 거쳐야 한다.
   - 현재 코드(`0600_deal_flow.sql`, `src/app/me/projects/page.tsx`): `in_progress`, `delivered` 등 계약 체결 이후에도 의뢰인이 `cancel_deal`로 즉시 취소할 수 있다.
   - 방향: 계약 체결(`signed`) 이전 단계(`scheduled`, `recruiting`, `closed`, `contract_pending`)에서만 직접 취소를 허용하고, 체결 이후에는 정상 완료 또는 환불 흐름(`/payments/refund`, `/admin/refunds`)을 타도록 제한하는 방향으로 정리한다.
