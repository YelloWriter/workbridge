import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { ADMIN_TABLES } from "@/lib/admin-tables";

export default function AdminHomePage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">관리 목록을 준비하고 있습니다.</p>}>
      <AdminHome />
    </Suspense>
  );
}

async function AdminHome() {
  await connection();
  const { user, allowed } = await requireAdmin();
  if (!user) redirect("/login?next=/admin");
  if (!allowed) return <p className="wb-page py-14">관리자 계정이 아닙니다. 0104 SQL 실행 후 시연 계정의 역할을 admin으로 저장해야 합니다.</p>;

  const groups = [...new Set(ADMIN_TABLES.map((table) => table.group))];
  return (
    <main className="wb-page py-14">
      <h1 className="text-3xl font-semibold">관리</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">사이트가 저장하는 표를 보고, 고치고, 지우거나 되돌립니다. 비밀번호와 비밀 키는 여기 없습니다.</p>
      {groups.map((group) => (
        <section key={group} className="mt-8">
          <h2 className="text-lg font-semibold">{group}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {ADMIN_TABLES.filter((table) => table.group === group).map((table) => (
              <li key={table.key}>
                <Link href={`/admin/tables/${table.key}`} className="block rounded-2xl border border-slate-200 p-4 hover:border-slate-400">
                  {table.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
