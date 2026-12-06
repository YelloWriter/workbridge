"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { giveUpSelection, updateMyApplication, withdrawMyApplication } from "@/app/me/applications/actions";
import { buttonClass, inputClass } from "./section";

export function EditApplicationForm({
  applicationId, coverLetter, amount, days,
}: { applicationId: string; coverLetter: string; amount: number; days: number }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(updateMyApplication.bind(null, applicationId), {});
  if (!open) {
    return <button type="button" className="text-sm text-teal-800 underline" onClick={() => setOpen(true)}>지원서 수정</button>;
  }
  return <form action={action} className="mt-4 space-y-4 rounded-xl bg-slate-50 p-4">
    <label className="block text-sm font-semibold">자기소개
      <textarea name="cover_letter" required maxLength={5000} rows={6} className={inputClass} defaultValue={state.values?.coverLetter ?? coverLetter} />
    </label>
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block text-sm font-semibold">예상 금액 (원)
        <input type="number" name="proposed_amount" required min={1} step={1} className={inputClass} defaultValue={state.values?.amount ?? amount} />
      </label>
      <label className="block text-sm font-semibold">예상 기간 (일)
        <input type="number" name="proposed_days" required min={1} max={3650} step={1} className={inputClass} defaultValue={state.values?.days ?? days} />
      </label>
    </div>
    {state.error && <p className="text-sm text-red-700">{state.error}</p>}
    {state.success && <p className="text-sm text-teal-800">{state.success}</p>}
    <button disabled={pending} className={buttonClass}>{pending ? "저장하고 있어요…" : "수정 내용 저장"}</button>
  </form>;
}

export function WithdrawButton({ applicationId }: { applicationId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  return <div>
    <button type="button" disabled={pending} className="text-sm text-red-700 underline disabled:opacity-50" onClick={() => {
      if (!window.confirm("이 지원을 철회할까요? 철회하면 목록에서 빠지고, 모집 중이면 다시 지원할 수 있습니다.")) return;
      setPending(true);
      void withdrawMyApplication(applicationId).then((result) => {
        setError(result.error);
        setPending(false);
        if (!result.error) router.refresh();
      });
    }}>{pending ? "철회하고 있어요…" : "지원 철회"}</button>
    {error && <p className="text-sm text-red-700">{error}</p>}
  </div>;
}

export function GiveUpButton({ applicationId }: { applicationId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  return <div className="mt-3">
    <button type="button" disabled={pending} className="text-sm text-red-700 underline disabled:opacity-50" onClick={() => {
      if (!window.confirm("금액 합의를 포기할까요? 이 지원은 거절 처리되고, 프로젝트는 다시 모집 중 상태가 됩니다.")) return;
      setPending(true);
      void giveUpSelection(applicationId).then((result) => {
        setError(result.error);
        setPending(false);
        if (!result.error) router.refresh();
      });
    }}>{pending ? "처리하고 있어요…" : "합의 포기"}</button>
    {error && <p className="text-sm text-red-700">{error}</p>}
  </div>;
}
