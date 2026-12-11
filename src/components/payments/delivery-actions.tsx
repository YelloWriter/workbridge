"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { approveDelivery, requestDelivery } from "@/app/payments/actions";

export function DeliveryActions({
  contractId,
  role,
  projectStatus,
  paymentStatus,
  deliveryRequestedAt,
  deliveryResult,
}: {
  contractId: string;
  role: "client" | "freelancer";
  projectStatus: string;
  paymentStatus: string | null;
  deliveryRequestedAt?: string | null;
  deliveryResult?: { link: string; memo: string } | null;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [link, setLink] = useState("");
  const [memo, setMemo] = useState("");

  async function run(action: (id: string) => Promise<{ error: string | null }>) {
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const result = await action(contractId);
      setError(result.error);
      if (!result.error) router.refresh();
    } catch { setError("연결하지 못했습니다. 잠시 후 다시 시도해 주세요."); }
    finally { setPending(false); }
  }

  async function report() {
    setPending(true);
    setError(null);
    setNotice(null);
    try {
      const result = await requestDelivery(contractId, { link, memo });
      if (result.error) setError(result.error);
      else {
        if (!result.detailSaved) {
          setNotice("작업 완료는 보고했습니다. 결과물 링크와 메모를 저장할 칸이 아직 없어 의뢰인 화면에는 나중에 표시됩니다.");
        }
        router.refresh();
      }
    } catch { setError("연결하지 못했습니다. 잠시 후 다시 시도해 주세요."); }
    finally { setPending(false); }
  }

  const canDeliver = role === "freelancer" && paymentStatus === "paid" && projectStatus === "in_progress";
  const canApprove = role === "client" && paymentStatus === "paid" && projectStatus === "delivered";
  const waitingApproval = paymentStatus === "paid" && projectStatus === "delivered";
  if (!canDeliver && !waitingApproval) return null;
  const autoAt = deliveryRequestedAt ? new Date(new Date(deliveryRequestedAt).getTime() + 7 * 24 * 60 * 60 * 1000) : null;
  const autoLabel = autoAt
    ? new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" }).format(autoAt)
    : null;
  const safeLink = deliveryResult?.link && /^https?:\/\//i.test(deliveryResult.link) ? deliveryResult.link : "";

  return (
    <div className="mt-6 space-y-3">
      {deliveryResult && (safeLink || deliveryResult.memo) && (
        <section className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <h3 className="text-sm font-semibold text-slate-900">결과물</h3>
          {safeLink && (
            <a href={safeLink} target="_blank" rel="noreferrer" className="mt-2 block break-all text-sm font-semibold text-teal-800 underline">{safeLink}</a>
          )}
          {deliveryResult.memo && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-800">{deliveryResult.memo}</p>}
        </section>
      )}
      {canDeliver && (
        <div className="space-y-3 rounded-xl border border-teal-200 bg-teal-50 p-4">
          <p className="text-sm font-semibold text-teal-950">작업 완료를 보고하려면 결과물 링크와 메모가 필요합니다.</p>
          <label className="block text-sm font-semibold text-slate-800">결과물 링크
            <input value={link} onChange={(event) => setLink(event.target.value)} required type="url" inputMode="url" maxLength={500} placeholder="https:// 로 시작하는 주소" className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3" />
          </label>
          <label className="block text-sm font-semibold text-slate-800">메모
            <textarea value={memo} onChange={(event) => setMemo(event.target.value)} required rows={4} maxLength={1000} placeholder="결과물을 어디서 어떻게 확인하면 되는지 적어 주세요." className="mt-2 w-full rounded-lg border border-slate-300 bg-white p-3" />
          </label>
          <button type="button" disabled={pending} onClick={() => void report()} className="rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-50">
            {pending ? "보고하고 있어요…" : "작업 완료 보고"}
          </button>
        </div>
      )}
      {canApprove && (
        <button type="button" disabled={pending} onClick={() => void run(approveDelivery)} className="rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-50">
          완료 승인
        </button>
      )}
      {waitingApproval && (
        <p className="text-sm leading-6 text-slate-700">
          의뢰인이 완료 승인을 눌러야 프리랜서 정산 금액이 확정됩니다.
          {autoLabel ? ` ${autoLabel}까지 승인이 없으면 자동으로 승인됩니다.` : " 작업 완료 보고 후 7일이 지나면 자동으로 승인됩니다."}
        </p>
      )}
      <p className="text-xs text-slate-500">실제 계좌 송금은 하지 않습니다. 수수료 10%를 뺀 금액만 확정합니다.</p>
      {notice && <p role="status" className="text-sm leading-6 text-amber-800">{notice}</p>}
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
