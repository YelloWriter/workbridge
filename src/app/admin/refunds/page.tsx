import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin, seoulTime, serviceClient } from "@/lib/admin";

export default function AdminRefundsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">환불 목록을 준비하고 있습니다.</p>}>
      <RefundList />
    </Suspense>
  );
}

async function RefundList() {
  await connection();
  const { user, allowed } = await requireAdmin();
  if (!user) redirect("/login?next=/admin/refunds");
  if (!allowed) return <p className="wb-page py-14">이 목록은 팀에서 정한 계정만 볼 수 있습니다.</p>;

  const admin = serviceClient();
  if (!admin) return <p className="wb-page py-14">서버 연결 정보가 없습니다.</p>;
  const { data, error } = await admin
    .from("payments")
    .select("id, order_id, contract_id, amount, fee_amount, payout_amount, updated_at")
    .eq("status", "refunded")
    .is("deleted_at", null)
    .order("updated_at", { ascending: false })
    .limit(100);

  return (
    <main className="wb-page py-14">
      <p className="text-sm"><Link href="/admin" className="underline">관리 목록</Link></p>
      <h1 className="mt-3 text-3xl font-semibold">환불된 결제</h1>
      <p className="mt-2 text-sm text-slate-600">보관 중에서 환불로 바뀐 결제입니다. 여기서 다시 돌리지는 않습니다.</p>
      {error && <p className="mt-4 text-sm text-red-700">결제 표를 불러오지 못했습니다.</p>}
      <ul className="mt-6 space-y-3">
        {(data ?? []).length === 0 && !error && <li className="text-sm text-slate-500">환불된 결제가 없습니다.</li>}
        {(data ?? []).map((row) => (
          <li key={row.id} className="rounded-2xl border border-slate-200 p-5 text-sm">
            <p className="font-medium">{row.order_id}</p>
            <p className="mt-1">{Number(row.amount).toLocaleString("ko-KR")}원</p>
            <p className="mt-1 text-slate-600">수수료 {Number(row.fee_amount).toLocaleString("ko-KR")}원 · 정산 {Number(row.payout_amount).toLocaleString("ko-KR")}원</p>
            <p className="mt-1 text-xs text-slate-500">
              <Link href={`/payments/${row.contract_id}`} className="underline">결제 화면</Link>
              {" · "}
              {seoulTime(row.updated_at)}
            </p>
          </li>
        ))}
      </ul>
    </main>
  );
}
