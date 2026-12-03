import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin, seoulTime, serviceClient } from "@/lib/admin";

export default function AdminTaxPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">세금계산서 신청을 준비하고 있습니다.</p>}>
      <TaxList />
    </Suspense>
  );
}

async function TaxList() {
  await connection();
  const { user, allowed } = await requireAdmin();
  if (!user) redirect("/login?next=/admin/tax-invoices");
  if (!allowed) return <p className="wb-page py-14">이 목록은 팀에서 정한 계정만 볼 수 있습니다.</p>;

  const admin = serviceClient();
  if (!admin) return <p className="wb-page py-14">서버 연결 정보가 없습니다.</p>;
  const { data, error } = await admin
    .from("tax_invoice_requests")
    .select("id, payment_id, business_name, email, created_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <main className="wb-page py-14">
      <p className="text-sm"><Link href="/admin" className="underline">관리 목록</Link></p>
      <h1 className="mt-3 text-3xl font-semibold">세금계산서 신청</h1>
      <p className="mt-2 text-sm text-slate-600">신청만 모여 있습니다. 여기서 발행하지는 않습니다.</p>
      {error && <p className="mt-4 text-sm text-red-700">신청 표를 불러오지 못했습니다. 0503 SQL을 실행했는지 확인해 주세요.</p>}
      <ul className="mt-6 space-y-3">
        {(data ?? []).length === 0 && !error && <li className="text-sm text-slate-500">아직 신청이 없습니다.</li>}
        {(data ?? []).map((row) => (
          <li key={row.id} className="rounded-2xl border border-slate-200 p-5 text-sm">
            <p className="font-medium">{row.business_name}</p>
            <p className="mt-1">{row.email}</p>
            <p className="mt-1 text-xs text-slate-500">결제 {row.payment_id}</p>
            <p className="mt-1 text-xs text-slate-500">{seoulTime(row.created_at)}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
