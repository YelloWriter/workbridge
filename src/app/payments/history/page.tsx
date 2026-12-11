import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PartForm } from "./part-form";

const STATUS_LABEL: Record<string, string> = {
  ready: "결제 대기",
  paid: "에스크로 보관",
  paid_out: "정산 완료",
  failed: "실패",
  refunded: "환불",
};

export default function HistoryPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center">결제 내역을 준비하고 있습니다.</p>}>
      <HistoryContent />
    </Suspense>
  );
}

async function HistoryContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/payments/history");
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const freelancer = profile?.role === "freelancer";

  const { data: payments, error } = await supabase
    .from("payments")
    .select("id, contract_id, order_id, amount, fee_amount, payout_amount, status, created_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (error) return <p className="mx-auto max-w-xl p-8">결제 내역을 불러오지 못했습니다.</p>;
  const ids = (payments ?? []).map((payment) => payment.id);
  const contractIds = [...new Set((payments ?? []).map((payment) => payment.contract_id))];
  const { data: mine } = contractIds.length
    ? await supabase.from("reviews").select("contract_id").eq("reviewer_id", user.id).in("contract_id", contractIds).is("deleted_at", null)
    : { data: [] };
  const reviewed = new Set((mine ?? []).map((review) => review.contract_id));
  const { data: parts } = ids.length
    ? await supabase.from("payment_parts").select("id, payment_id, amount, note").in("payment_id", ids).is("deleted_at", null)
    : { data: [] };

  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-semibold">{freelancer ? "내 정산 내역" : "내 결제 내역"}</h1>
      {!freelancer && <p className="mt-2 text-sm text-slate-600">
        <Link href="/payments/refund" className="underline">환불</Link>
        {" · "}
        <Link href="/payments/tax-invoice" className="underline">세금계산서</Link>
      </p>}
      {freelancer && <p className="mt-2 text-sm text-slate-600">수수료를 제외한 정산 금액을 확인하세요. 시연에서는 실제 계좌 송금은 하지 않습니다. <Link href="/contracts" className="underline">내 계약 보기</Link></p>}
      <ul className="mt-6 space-y-3">
        {(payments ?? []).length === 0 && <li className="text-sm text-slate-500">{freelancer ? "아직 정산 내역이 없습니다." : "아직 결제가 없습니다."}</li>}
        {(payments ?? []).map((payment) => (
          <li key={payment.id} className="rounded-lg border border-slate-200 p-4 text-sm">
            <Link href={freelancer ? `/contracts/${payment.contract_id}` : `/payments/${payment.contract_id}`} className="font-medium underline">{payment.order_id}</Link>
            <p className="mt-1">{STATUS_LABEL[payment.status] ?? payment.status} · {Number(payment.amount).toLocaleString("ko-KR")}원</p>
            <p className="text-slate-500">수수료 {Number(payment.fee_amount).toLocaleString("ko-KR")}원 · 정산 {Number(payment.payout_amount).toLocaleString("ko-KR")}원</p>
            <ul className="mt-2 space-y-1 text-xs text-slate-600">
              {(parts ?? []).filter((part) => part.payment_id === payment.id).map((part) => (
                <li key={part.id}>부분 정산 {Number(part.amount).toLocaleString("ko-KR")}원 · {part.note}</li>
              ))}
            </ul>
            {!freelancer && (payment.status === "paid" || payment.status === "paid_out") && <PartForm paymentId={payment.id} />}
            {(payment.status === "paid" || payment.status === "paid_out") && (
              <p className="mt-2 text-xs">
                <Link href={`/contracts/${payment.contract_id}/workspace`} className="font-medium text-teal-800 underline">
                  {payment.status === "paid_out"
                    ? "체크포인트 보드 · 작업 로그(7일) / 작업물(30일) 백업"
                    : "체크포인트 보드 열기"}
                </Link>
              </p>
            )}
            {payment.status === "paid_out" && (reviewed.has(payment.contract_id)
              ? <p className="mt-2 text-xs text-slate-500">리뷰를 작성했습니다.</p>
              : <p className="mt-2"><Link href={`/reviews/new/${payment.contract_id}`} className="underline">리뷰 작성</Link></p>)}
          </li>
        ))}
      </ul>
    </main>
  );
}
