"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { requestRefund } from "@/app/payments/actions";
import { createClient } from "@/lib/supabase/client";

type Paid = { id: string; order_id: string; amount: number };

export default function RefundPage() {
  const [rows, setRows] = useState<Paid[]>([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      setMessage("Supabase 연결 정보가 아직 없습니다.");
      return;
    }
    const supabase = createClient();
    supabase.auth.getUser().then(async ({ data }) => {
      if (!data.user) {
        setMessage("로그인한 뒤 다시 열어 주세요.");
        return;
      }
      const { data: payments, error } = await supabase
        .from("payments")
        .select("id, order_id, amount")
        .eq("status", "paid")
        .is("deleted_at", null);
      if (error) setMessage("보관 중인 결제를 불러오지 못했습니다.");
      else setRows((payments ?? []) as Paid[]);
    });
  }, []);

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-12">
      <h1 className="text-2xl font-semibold">환불 요청</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">에스크로에 보관 중인 결제만 환불로 바꿉니다. 이미 정산된 금액은 여기서 바꾸지 않습니다.</p>
      <p className="mt-4 text-sm"><Link href="/payments/history" className="underline">결제 내역</Link></p>
      {message && <p className="mt-4 text-sm">{message}</p>}
      <ul className="mt-6 space-y-3">
        {rows.length === 0 && !message && <li className="text-sm text-slate-500">보관 중인 결제가 없습니다.</li>}
        {rows.map((row) => (
          <li key={row.id} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-4 text-sm">
            <span>{row.order_id} · {Number(row.amount).toLocaleString("ko-KR")}원</span>
            <button
              type="button"
              className="rounded-lg border border-red-300 px-3 py-2 text-red-700"
              onClick={async () => {
                const result = await requestRefund(row.id);
                setMessage(result.error ?? "환불 상태로 바꿨습니다.");
                if (!result.error) setRows((current) => current.filter((item) => item.id !== row.id));
              }}
            >
              환불
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}
