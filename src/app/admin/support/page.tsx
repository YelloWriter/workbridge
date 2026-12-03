import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin, seoulTime, serviceClient } from "@/lib/admin";

export default function AdminSupportPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">고객센터 글을 준비하고 있습니다.</p>}>
      <SupportList />
    </Suspense>
  );
}

async function SupportList() {
  await connection();
  const { user, allowed } = await requireAdmin();
  if (!user) redirect("/login?next=/admin/support");
  if (!allowed) return <p className="wb-page py-14">이 목록은 팀에서 정한 계정만 볼 수 있습니다.</p>;

  const admin = serviceClient();
  if (!admin) return <p className="wb-page py-14">서버 연결 정보가 없습니다.</p>;
  const { data, error } = await admin
    .from("support_messages")
    .select("id, name, email, body, created_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(100);

  return (
    <main className="wb-page py-14">
      <p className="text-sm"><Link href="/admin" className="underline">관리 목록</Link></p>
      <h1 className="mt-3 text-3xl font-semibold">고객센터 글</h1>
      {error && <p className="mt-4 text-sm text-red-700">문의 표를 불러오지 못했습니다. 0102 SQL을 실행했는지 확인해 주세요.</p>}
      <ul className="mt-6 space-y-4">
        {(data ?? []).length === 0 && !error && <li className="text-sm text-slate-500">아직 문의가 없습니다.</li>}
        {(data ?? []).map((row) => (
          <li key={row.id} className="rounded-2xl border border-slate-200 p-5 text-sm">
            <p className="font-medium">{row.name} · {row.email}</p>
            <p className="mt-1 text-xs text-slate-500">{seoulTime(row.created_at)}</p>
            <p className="mt-3 whitespace-pre-wrap leading-6">{row.body}</p>
          </li>
        ))}
      </ul>
    </main>
  );
}
