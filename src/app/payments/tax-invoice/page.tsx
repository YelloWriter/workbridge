"use client";

import { useActionState } from "react";
import Link from "next/link";
import { requestTaxInvoice } from "@/app/payments/actions";

export default function TaxInvoicePage() {
  const [state, action, pending] = useActionState(requestTaxInvoice, null);
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-12">
      <h1 className="text-2xl font-semibold">세금계산서 신청</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">결제 건에 대해 사업자 이름과 받을 이메일을 남깁니다. 실제 발행 연동은 하지 않습니다.</p>
      <form action={action} className="mt-6 space-y-4">
        <label className="block text-sm">
          결제 번호
          <input name="payment_id" required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" placeholder="결제 내역의 결제 id" />
        </label>
        <label className="block text-sm">
          사업자 이름
          <input name="business_name" required maxLength={80} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
        </label>
        <label className="block text-sm">
          이메일
          <input name="email" type="email" required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
        </label>
        {state?.message && <p className={`text-sm ${state.ok ? "text-teal-800" : "text-red-700"}`}>{state.message}</p>}
        <button type="submit" disabled={pending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60">
          {pending ? "저장 중…" : "신청"}
        </button>
      </form>
      <p className="mt-6 text-sm"><Link href="/payments/history" className="underline">결제 내역</Link></p>
    </main>
  );
}
