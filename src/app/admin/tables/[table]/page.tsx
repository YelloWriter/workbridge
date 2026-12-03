import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin, seoulTime, serviceClient } from "@/lib/admin";
import { adminTable, rowId } from "@/lib/admin-tables";

export default function AdminTablePage({
  params, searchParams,
}: {
  params: Promise<{ table: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">목록을 준비하고 있습니다.</p>}>
      <TableList params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function TableList({
  params, searchParams,
}: {
  params: Promise<{ table: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  await connection();
  const { table: key } = await params;
  const { status } = await searchParams;
  const table = adminTable(key);
  if (!table) notFound();
  const gate = await requireAdmin();
  if (!gate.user) redirect(`/login?next=/admin/tables/${key}`);
  if (!gate.allowed) return <p className="wb-page py-14">관리자 계정이 아닙니다.</p>;
  const admin = serviceClient();
  if (!admin) return <p className="wb-page py-14">서버 연결 정보가 없습니다.</p>;

  const columns = [...new Set([...table.pk, ...table.list, table.softDelete ? "deleted_at" : ""].filter(Boolean))];
  let query = admin.from(table.key).select(columns.join(",")).order(table.order, { ascending: false }).limit(50);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;

  return (
    <main className="wb-page py-14">
      <p className="text-sm"><Link href="/admin" className="underline">관리 목록</Link></p>
      <h1 className="mt-3 text-3xl font-semibold">{table.label}</h1>
      <p className="mt-2 text-sm text-slate-600">최근 50건입니다. 지운 행도 함께 보입니다.</p>
      {error && <p className="mt-4 text-sm text-red-700">{error.message}</p>}
      <ul className="mt-6 space-y-3">
        {((data ?? []) as unknown as Record<string, unknown>[]).length === 0 && !error && <li className="text-sm text-slate-500">자료가 없습니다.</li>}
        {((data ?? []) as unknown as Record<string, unknown>[]).map((row) => {
          const id = rowId(table, row);
          return (
            <li key={id}>
              <Link href={`/admin/tables/${table.key}/${id}`} className="block rounded-2xl border border-slate-200 p-4 text-sm hover:border-slate-400">
                <p className="font-medium">{table.list.map((column) => show(row[column])).filter(Boolean).join(" · ")}</p>
                {row.deleted_at ? <p className="mt-1 text-xs text-red-700">삭제됨 {seoulTime(String(row.deleted_at))}</p> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </main>
  );
}

function show(value: unknown) {
  if (value == null || value === "") return "";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return "";
  return String(value);
}
