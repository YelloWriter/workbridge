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
}: {
  contractId: string;
  role: "client" | "freelancer";
  projectStatus: string;
  paymentStatus: string | null;
  deliveryRequestedAt?: string | null;
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function run(action: (id: string) => Promise<{ error: string | null }>) {
    setPending(true);
    setError(null);
    try {
      const result = await action(contractId);
      setError(result.error);
      if (!result.error) router.refresh();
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

  return (
    <div className="mt-6 space-y-2">
      {canDeliver && (
        <button type="button" disabled={pending} onClick={() => void run(requestDelivery)} className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50">
          작업 완료 보고
        </button>
      )}
      {canApprove && (
        <button type="button" disabled={pending} onClick={() => void run(approveDelivery)} className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50">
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
      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
    </div>
  );
}
