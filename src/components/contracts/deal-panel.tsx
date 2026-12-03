"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { decideExtension, requestExtension, type ExtensionState } from "@/app/contracts/deal-actions";

export function ExtensionRequestForm({ contractId }: { contractId: string }) {
  const [state, action, pending] = useActionState(requestExtension.bind(null, contractId), {} as ExtensionState);
  return <form action={action} className="mt-6 space-y-3 rounded-xl border border-slate-200 p-4">
    <h2 className="text-sm font-semibold">작업 기간 연장 요청</h2>
    <p className="text-xs leading-5 text-slate-500">의뢰인이 승인하면 계약 종료일에 요청한 일수가 더해집니다.</p>
    <label className="block text-sm">추가 일수
      <input name="extra_days" type="number" min={1} max={365} required className="mt-1 w-full rounded-lg border border-slate-300 p-2" />
    </label>
    <label className="block text-sm">이유
      <textarea name="reason" required maxLength={500} rows={3} className="mt-1 w-full rounded-lg border border-slate-300 p-2" />
    </label>
    {state.error && <p className="text-sm text-red-700">{state.error}</p>}
    {state.ok && <p className="text-sm text-teal-800">연장 요청을 보냈습니다.</p>}
    <button disabled={pending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-50">{pending ? "보내는 중…" : "연장 요청"}</button>
  </form>;
}

export function ExtensionDecision({ extensionId, days, reason }: { extensionId: string; days: number; reason: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  async function run(approve: boolean) {
    setPending(true);
    const result = await decideExtension(extensionId, approve);
    setError(result.error);
    setPending(false);
    if (!result.error) router.refresh();
  }
  return <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm">
    <p className="font-semibold">기간 연장 요청 · {days}일</p>
    <p className="mt-2 whitespace-pre-wrap leading-6">{reason}</p>
    <div className="mt-3 flex gap-2">
      <button type="button" disabled={pending} onClick={() => void run(true)} className="rounded-lg bg-teal-800 px-4 py-2 text-white disabled:opacity-50">승인</button>
      <button type="button" disabled={pending} onClick={() => void run(false)} className="rounded-lg border border-slate-300 px-4 py-2 disabled:opacity-50">거절</button>
    </div>
    {error && <p className="mt-2 text-red-700">{error}</p>}
  </div>;
}

export function ReviewLink({ contractId }: { contractId: string }) {
  return <p className="mt-4 text-sm">
    <Link href={`/reviews/new/${contractId}`} className="inline-flex rounded-lg bg-teal-800 px-4 py-2 font-semibold text-white">리뷰 작성</Link>
  </p>;
}
