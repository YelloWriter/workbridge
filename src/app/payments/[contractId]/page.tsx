import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { DeliveryActions } from "@/components/payments/delivery-actions";
import { loadDeliveryResult } from "@/components/payments/delivery-result";
import { PayButton } from "@/components/payments/pay-button";
import { ActionButton } from "@/components/projects/action-button";
import { dangerButtonClass } from "@/components/projects/ui";
import { terminateUnpaidContract } from "@/app/contracts/deal-actions";
import { startPayment } from "@/app/payments/actions";
import { createClient } from "@/lib/supabase/server";
import { workPhase } from "@/components/contracts/phase";
import { PhaseBadge } from "@/components/projects/ui";

function won(value: number) {
  return `${Number(value).toLocaleString("ko-KR")}원`;
}

export default function PaymentPage({ params }: { params: Promise<{ contractId: string }> }) {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">결제를 준비하고 있습니다.</p>}>
      <PaymentContent params={params} />
    </Suspense>
  );
}

async function PaymentContent({ params }: { params: Promise<{ contractId: string }> }) {
  await connection();
  const { contractId } = await params;
  const supabase = await createClient();
  await supabase.rpc("approve_due_deliveries");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return <p className="mx-auto max-w-xl p-8">로그인한 뒤 다시 열어 주세요.</p>;
  }

  const { data: contract, error } = await supabase
    .from("contracts")
    .select("id, client_id, freelancer_id, agreed_amount, status, project_id")
    .eq("id", contractId)
    .is("deleted_at", null)
    .maybeSingle();

  if (error || !contract) {
    return <p className="mx-auto max-w-xl p-8">이 계약을 볼 수 없습니다.</p>;
  }

  const [{ data: project }, { data: payments }, { data: myReview }] = await Promise.all([
    supabase.from("projects").select("title, status, delivery_requested_at").eq("id", contract.project_id).maybeSingle(),
    supabase.from("payments").select("id, order_id, amount, fee_amount, payout_amount, status").eq("contract_id", contractId).is("deleted_at", null).order("created_at", { ascending: false }),
    supabase.from("reviews").select("id").eq("contract_id", contractId).eq("reviewer_id", user.id).is("deleted_at", null).maybeSingle(),
  ]);
  const payment = (payments ?? []).find((item) => ["ready", "paid", "paid_out"].includes(item.status)) ?? payments?.[0] ?? null;
  const role = user.id === contract.client_id ? "client" : "freelancer";
  const amount = Number(payment?.amount ?? contract.agreed_amount);
  const fee = payment ? Number(payment.fee_amount) : Math.floor(amount * 10 / 100);
  const payout = payment ? Number(payment.payout_amount) : amount - fee;
  const clientKey = process.env.NEXT_TOSS_CLIENT_KEY ?? process.env.NEXT_PUBLIC_TOSS_CLIENT_KEY ?? "";

  async function begin() {
    "use server";
    await startPayment(contractId);
  }

  const phase = workPhase({
    role,
    contractStatus: contract.status,
    projectStatus: project?.status ?? "",
    paymentStatus: payment?.status ?? null,
  });

  const deliveryResult = await loadDeliveryResult(contractId);
  const settled = payment?.status === "paid_out";

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-12">
      <h1 className="text-2xl font-semibold text-slate-900">{settled ? "정산이 완료되었습니다" : (project?.title ?? "결제")}</h1>
      {settled && <p className="mt-2 text-slate-600">{project?.title ?? "프로젝트"}</p>}
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <PhaseBadge label={phase.badge} size="lg" />
        {!(settled && myReview) && <p className="text-sm font-semibold text-slate-900">{phase.action}</p>}
      </div>
      {settled && !myReview && (
        <Link href={`/reviews/new/${contractId}`} className="mt-6 inline-flex items-center justify-center rounded-lg bg-teal-800 px-5 py-3 text-base font-semibold text-white hover:bg-teal-900">리뷰 작성</Link>
      )}
      {settled && myReview && <p className="mt-6 text-sm text-slate-600">리뷰를 작성했습니다.</p>}
      <dl className="mt-6 space-y-2 text-sm">
        <div className="flex justify-between"><dt>계약 금액</dt><dd>{won(amount)}</dd></div>
        <div className="flex justify-between"><dt>수수료 10%</dt><dd>{won(fee)}</dd></div>
        <div className="flex justify-between"><dt>정산 금액</dt><dd>{won(payout)}</dd></div>
      </dl>
      {role === "client" && !payment && contract.status === "signed" && project?.status === "contract_pending" && (
        <form action={begin} className="mt-6">
          <button className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white">결제 준비</button>
        </form>
      )}
      {role === "client" && payment?.status === "ready" && (
        <div className="mt-6">
          <PayButton clientKey={clientKey} customerKey={user.id} orderId={payment.order_id} amount={Number(payment.amount)} orderName={project?.title ?? "WorkBridge 계약"} />
        </div>
      )}
      <DeliveryActions contractId={contractId} role={role} projectStatus={project?.status ?? ""} paymentStatus={payment?.status ?? null} deliveryRequestedAt={project?.delivery_requested_at ?? null} deliveryResult={deliveryResult} />
      {contract.status === "signed" && project?.status === "contract_pending" && !["paid", "paid_out"].includes(payment?.status ?? "") && (
        <div className="mt-6">
          <ActionButton
            action={terminateUnpaidContract.bind(null, contractId)}
            label="미결제 계약 해지"
            pendingLabel="해지하고 있어요…"
            confirmText="아직 결제가 진행되지 않은 체결 계약입니다. 미결제 계약을 해지하고 프로젝트를 취소 상태로 종료할까요?"
            className={dangerButtonClass}
          />
        </div>
      )}
      <p className="mt-8 flex flex-wrap gap-4 text-sm">
        <Link href={`/contracts/${contractId}`} className="underline">계약서 보기</Link>
        <Link href="/payments/history" className="underline">결제 내역</Link>
      </p>
    </main>
  );
}
