"use client";

import { useActionState, useState } from "react";
import { addPaymentPart } from "@/app/payments/actions";

export function PartForm({ paymentId }: { paymentId: string }) {
  const [state, action, pending] = useActionState(addPaymentPart, null);
  const [rawAmount, setRawAmount] = useState("");
  const formatted = rawAmount ? Number(rawAmount).toLocaleString("ko-KR") : "";

  return (
    <form
      action={(fd) => {
        setRawAmount("");
        return action(fd);
      }}
      className="mt-3 flex flex-wrap items-end gap-2"
    >
      <input type="hidden" name="payment_id" value={paymentId} />
      <input type="hidden" name="amount" value={rawAmount} />
      <label className="text-xs">
        금액 (원)
        <input
          type="text"
          inputMode="numeric"
          required
          value={formatted}
          onChange={(e) => setRawAmount(e.target.value.replace(/[^\d]/g, "").slice(0, 12))}
          placeholder="1,000,000"
          className="mt-1 block w-32 rounded border border-slate-300 px-2 py-1 tabular-nums"
        />
      </label>
      <label className="text-xs">
        메모
        <input name="note" required maxLength={200} className="mt-1 block w-40 rounded border border-slate-300 px-2 py-1" />
      </label>
      <button type="submit" disabled={pending} className="rounded border border-slate-300 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50">
        {pending ? "기록 중…" : "부분 정산 기록"}
      </button>
      {state?.message && <p className="w-full text-xs text-slate-600">{state.message}</p>}
    </form>
  );
}
