/** 알림을 펼치지 않아도 "지금 내 차례인지"를 고르기 위한 화면 기준. DB 문장은 바꾸지 않는다. */
const ACTION_TYPES = new Set([
  "application_submitted",
  "application_accepted",
  "amount_proposed",
  "amount_agreed",
  "amount_declined",
  "contract_signed",
  "payment_completed",
  "delivery_requested",
  "review_requested",
  "extension_requested",
  "report_submitted",
  "design_handed_off",
  "retention_expiring",
]);

export function needsMyAction(note: { type: string; title: string; body: string }) {
  const text = `${note.title}\n${note.body}`;
  if (/기다려|기다리고/.test(text)) return false;
  // 창업가 수락 알림은 빌더 동의를 기다리는 단계라 내 할 일로 올리지 않는다.
  if (note.type === "application_accepted" && /선정이 완료|자동 거절|합의를 진행해 주세요/.test(text)) return false;
  // 재제안 알림 중 창업가에게 가는 문장은 빌더의 동의를 기다리는 내용이다.
  if (note.type === "amount_proposed" && /동의하면/.test(text) && !/동의하거나|동의해 주세요|거부할 수/.test(text)) return false;
  // 체결 알림 중 빌더에게 가는 문장은 창업가 결제를 기다리는 내용이다.
  if (note.type === "contract_signed" && /창업가가 결제/.test(text) && !/결제 화면에서/.test(text)) return false;
  if (note.type === "amount_declined") return /재제안|다시 고를|다른 지원자/.test(text);
  return ACTION_TYPES.has(note.type);
}
