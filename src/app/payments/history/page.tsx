import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { PartForm } from "./part-form";

export const metadata: Metadata = {
  title: "결제 · 정산 내역",
  description: "WorkBridge 에스크로 결제, 수수료, 정산 내역과 체크포인트 보드를 한눈에 확인합니다.",
};

const STATUS_LABEL: Record<string, string> = {
  ready: "결제 대기",
  paid: "에스크로 보관",
  paid_out: "정산 완료",
  failed: "실패",
  refunded: "환불",
};

function friendlyOrderCode(orderId: string): string {
  const clean = orderId.replace(/^wb_/i, "");
  if (/^\d{6}_\d+$/.test(clean)) {
    return `결제번호 ${clean.replace("_", "-")}`;
  }
  return `결제번호 #${clean.slice(-8).toUpperCase()}`;
}

export default function HistoryPage() {
  return (
    <Suspense fallback={null}>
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

  const [{ data: mine }, { data: parts }, { data: contractRows }] = await Promise.all([
    contractIds.length
      ? supabase.from("reviews").select("contract_id").eq("reviewer_id", user.id).in("contract_id", contractIds).is("deleted_at", null)
      : Promise.resolve({ data: [] }),
    ids.length
      ? supabase.from("payment_parts").select("id, payment_id, amount, note").in("payment_id", ids).is("deleted_at", null)
      : Promise.resolve({ data: [] }),
    contractIds.length
      ? supabase.from("contracts").select("id, project_id").in("id", contractIds)
      : Promise.resolve({ data: [] }),
  ]);

  const projectIds = [...new Set((contractRows ?? []).map((c) => c.project_id).filter(Boolean))];
  const { data: projectRows } = projectIds.length
    ? await supabase.from("projects").select("id, title").in("id", projectIds)
    : { data: [] };

  const projectTitleById = new Map((projectRows ?? []).map((p) => [p.id, p.title]));
  const projectTitleByContractId = new Map(
    (contractRows ?? []).map((c) => [c.id, projectTitleById.get(c.project_id) ?? null])
  );
  const reviewed = new Set((mine ?? []).map((review) => review.contract_id));

  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-14">
      <header className="mb-8 border-b border-wb-line pb-6">
        <p className="mb-2 inline-flex rounded-full bg-wb-cream px-3 py-1 text-xs font-semibold text-wb-coral">WorkBridge</p>
        <h1 className="text-2xl font-bold tracking-tight text-wb-ink sm:text-3xl">{freelancer ? "내 정산 내역" : "내 결제 내역"}</h1>
        {!freelancer && (
          <p className="mt-2.5 flex flex-wrap gap-3 text-sm text-wb-muted">
            <Link href="/payments/refund" className="font-semibold text-wb-coral hover:underline">환불 요청</Link>
            <span>·</span>
            <Link href="/payments/tax-invoice" className="font-semibold text-wb-coral hover:underline">세금계산서</Link>
          </p>
        )}
        {freelancer && (
          <p className="mt-2.5 text-sm text-wb-muted">
            수수료 10%를 제외한 확정 정산 금액과 체크포인트 보드 백업 기한을 확인하세요.{" "}
            <Link href="/contracts" className="font-semibold text-wb-coral underline">내 계약 보기</Link>
          </p>
        )}
      </header>

      {(payments ?? []).length === 0 ? (
        <div className="wb-surface p-8 text-center">
          <p className="text-base font-bold text-wb-ink">
            {freelancer ? "아직 정산 내역이 없어요." : "아직 결제 내역이 없어요."}
          </p>
          <p className="mt-1.5 text-sm text-wb-muted">
            {freelancer
              ? "프로젝트에 지원해 계약을 체결하면 에스크로 보관 및 정산 내역이 여기에 표시돼요."
              : "AI 런칭 스튜디오에서 프로젝트를 열고 계약을 체결하면 안전하게 에스크로 결제를 진행할 수 있어요."}
          </p>
          <div className="mt-5">
            <Link
              href={freelancer ? "/projects" : "/studio"}
              className="inline-flex rounded-full bg-wb-coral px-5 py-2.5 text-xs font-semibold text-white hover:bg-wb-coral-hover"
            >
              {freelancer ? "모집 중인 프로젝트 찾기" : "AI 런칭 스튜디오 시작하기"}
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {(payments ?? []).map((payment) => {
            const projectTitle = projectTitleByContractId.get(payment.contract_id) || "에스크로 계약 결제";
            return (
              <article key={payment.id} className="wb-card flex flex-col justify-between p-5 text-sm">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <Link
                        href={freelancer ? `/contracts/${payment.contract_id}` : `/payments/${payment.contract_id}`}
                        className="line-clamp-2 font-bold text-wb-ink underline decoration-wb-line underline-offset-4 hover:text-wb-coral"
                      >
                        {projectTitle}
                      </Link>
                      <p className="mt-1 text-[11px] font-medium text-wb-muted">
                        {friendlyOrderCode(payment.order_id)}
                      </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-wb-cream px-2.5 py-0.5 text-xs font-semibold text-wb-coral">
                      {STATUS_LABEL[payment.status] ?? payment.status}
                    </span>
                  </div>
                  <p className="mt-3 text-lg font-bold tabular-nums text-wb-ink">
                    {Number(payment.amount).toLocaleString("ko-KR")}원
                  </p>
                  <p className="mt-1 text-xs tabular-nums text-wb-muted">
                    수수료 {Number(payment.fee_amount).toLocaleString("ko-KR")}원 · 정산 {Number(payment.payout_amount).toLocaleString("ko-KR")}원
                  </p>
                  <ul className="mt-2 space-y-1 text-xs tabular-nums text-wb-muted">
                    {(parts ?? []).filter((part) => part.payment_id === payment.id).map((part) => (
                      <li key={part.id}>부분 정산 {Number(part.amount).toLocaleString("ko-KR")}원 · {part.note}</li>
                    ))}
                  </ul>
                  {!freelancer && (payment.status === "paid" || payment.status === "paid_out") && <PartForm paymentId={payment.id} />}
                </div>
                <footer className="mt-4 flex flex-wrap items-center gap-3 border-t border-wb-line pt-3 text-xs">
                  {(payment.status === "paid" || payment.status === "paid_out") && (
                    <Link href={`/contracts/${payment.contract_id}/workspace`} className="font-semibold text-wb-coral underline">
                      {payment.status === "paid_out"
                        ? "작업 로그(7일) · 작업물(30일) 백업"
                        : "체크포인트 보드 열기"}
                    </Link>
                  )}
                  {payment.status === "paid_out" && (reviewed.has(payment.contract_id)
                    ? <span className="text-wb-muted">리뷰 작성 완료</span>
                    : <Link href={`/reviews/new/${payment.contract_id}`} className="font-semibold text-wb-ink underline">리뷰 작성</Link>)}
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
