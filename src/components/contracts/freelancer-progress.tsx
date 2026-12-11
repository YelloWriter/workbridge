import Link from "next/link";

export function FreelancerProgress({ contractId, projectStatus, payment }: {
  contractId: string;
  projectStatus: string;
  payment: { status: string; amount: number | string; fee_amount: number | string; payout_amount: number | string } | null;
}) {
  const paid = payment?.status === "paid";
  const settled = payment?.status === "paid_out";
  const title = settled ? "정산 완료" : projectStatus === "completed" ? "작업 완료" : projectStatus === "delivered" ? "완료 승인 대기" : paid && projectStatus === "in_progress" ? "작업을 시작하세요" : "의뢰인 결제 대기";
  const text = settled ? "의뢰인의 완료 승인이 끝났습니다. 정산 내역을 확인하고 의뢰인에 대한 리뷰를 남겨 주세요."
    : projectStatus === "completed" ? "작업이 완료되었습니다. 정산 처리 상태는 정산 내역에서 확인하세요."
    : projectStatus === "delivered" ? "작업 완료를 보고했습니다. 의뢰인의 완료 승인을 기다려 주세요."
    : paid && projectStatus === "in_progress" ? "프로젝트 대금이 에스크로에 보관되었습니다. 작업을 마치면 아래에서 작업 완료를 보고하세요."
    : "의뢰인의 에스크로 결제가 완료되면 작업을 시작할 수 있습니다. 프리랜서가 결제할 필요는 없습니다.";
  if (projectStatus === "cancelled" || payment?.status === "refunded") return <section className="mt-6 rounded-xl border border-slate-200 p-4"><h2 className="font-semibold">거래 종료</h2><p className="mt-2 text-sm">이 거래는 취소 또는 환불되었습니다.</p></section>;
  const won = (value: number | string) => `${Number(value).toLocaleString("ko-KR")}원`;
  return <section aria-label="작업 및 정산 현황" className="mt-6 rounded-xl border border-teal-200 bg-teal-50 p-5">
    <h2 className="font-semibold text-teal-900">{title}</h2><p className="mt-2 text-sm leading-7">{text}</p>
    {payment && (paid || settled) && <dl className="mt-4 space-y-2 text-sm">
      <div className="flex justify-between"><dt>전체 금액</dt><dd>{won(payment.amount)}</dd></div>
      <div className="flex justify-between"><dt>수수료</dt><dd>{won(payment.fee_amount)}</dd></div>
      <div className="flex justify-between font-semibold"><dt>{settled ? "확정 정산 금액" : "예상 정산 금액"}</dt><dd>{won(payment.payout_amount)}</dd></div>
    </dl>}
    <div className="mt-4 flex flex-wrap gap-4 text-sm text-teal-900 underline"><Link href="/payments/history">정산 내역 보기</Link>{settled && <Link href={`/reviews/new/${contractId}`}>의뢰인 리뷰 보기·작성</Link>}</div>
    {settled && <p className="mt-3 text-xs text-slate-600">시연에서는 정산 금액을 기록하며 실제 계좌 송금은 하지 않습니다.</p>}
  </section>;
}
