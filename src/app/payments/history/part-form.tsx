"use client";

import { useActionState } from "react";
import { addPaymentPart } from "@/app/payments/actions";

export function PartForm({ paymentId }: { paymentId: string }) {
  const [state, action, pending] = useActionState(addPaymentPart, null);
  return (
    <form action={action} className="mt-3 flex flex-wrap items-end gap-2">
      <input type="hidden" name="payment_id" value={paymentId} />
      <label className="text-xs">
        금액
        <input name="amount" type="number" min={1} required className="mt-1 block w-28 rounded border border-slate-300 px-2 py-1" />
      </label>
      <label className="text-xs">
        메모
        <input name="note" required maxLength={200} className="mt-1 block w-40 rounded border border-slate-300 px-2 py-1" />
      </label>
      <button type="submit" disabled={pending} className="rounded border border-slate-300 px-2 py-1 text-xs">
        부분 정산 기록
      </button>
      {state?.message && <p className="w-full text-xs text-slate-600">{state.message}</p>}
    </form>
  );
}
