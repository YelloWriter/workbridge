"use client";
import { useActionState } from "react";
import { reproposeAmount } from "@/app/projects/[id]/applicants/actions";
import { money } from "./model";
import { buttonClass, inputClass } from "./section";

export function ReproposeForm({
  projectId,
  applicationId,
  defaultAmount,
  previousAgreedAmount,
}: {
  projectId: string;
  applicationId: string;
  defaultAmount: number;
  previousAgreedAmount: number | null;
}) {
  const [state, action, pending] = useActionState(
    reproposeAmount.bind(null, projectId, applicationId),
    {}
  );

  return (
    <form action={action} className="mt-5 space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
      <p className="text-sm text-slate-600">
        {previousAgreedAmount
          ? `이전 제안 금액 ${money(previousAgreedAmount)} 합의가 결렬되었습니다. 새로운 합의 금액을 다시 제안할 수 있습니다.`
          : "새로운 합의 금액을 다시 제안할 수 있습니다."}
      </p>
      <label className="block text-sm font-semibold text-slate-800">
        새 합의 금액 (원)
        <input
          name="agreed_amount"
          type="number"
          required
          min={1}
          max={999999999999}
          step={1}
          defaultValue={defaultAmount}
          className={inputClass}
        />
      </label>
      <button type="submit" disabled={pending} className={buttonClass}>
        {pending ? "재제안하고 있어요…" : "새 합의 금액 재제안"}
      </button>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state.success && <p className="text-sm text-teal-800">{state.success}</p>}
    </form>
  );
}
