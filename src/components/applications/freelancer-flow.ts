/** Freelancer-only next steps; waiting for the client must never become a pay CTA. */
export function freelancerNextStep(input: {
  applicationId: string; contractId?: string; contractStatus?: string;
  projectStatus?: string; paymentStatus?: string | null;
}) {
  const href = input.contractId ? `/contracts/${input.contractId}` : `/contracts#application-${input.applicationId}`;
  if (input.projectStatus === "cancelled" || input.contractStatus === "cancelled") return { href, label: "취소 내역 확인" };
  if (!input.contractId || input.contractStatus === "negotiating") return { href: `/contracts#application-${input.applicationId}`, label: "합의 금액 확인" };
  if (input.contractStatus === "signing") return { href, label: "계약서 확인·서명" };
  if (input.projectStatus === "completed") return { href, label: "정산·리뷰 확인" };
  if (input.projectStatus === "delivered") return { href, label: "완료 승인 대기" };
  if (input.projectStatus === "in_progress" && input.paymentStatus === "paid") return { href, label: "작업 완료 보고" };
  return { href, label: "창업가 결제 현황" };
}
