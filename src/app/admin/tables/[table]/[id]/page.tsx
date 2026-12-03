import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { deleteAdminRow } from "@/app/admin/actions";
import { AdminEditor } from "../editor";
import { requireAdmin, serviceClient } from "@/lib/admin";
import { adminTable, parseRowId } from "@/lib/admin-tables";

export default function AdminRowPage({ params }: { params: Promise<{ table: string; id: string }> }) {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">항목을 준비하고 있습니다.</p>}>
      <RowContent params={params} />
    </Suspense>
  );
}

async function RowContent({ params }: { params: Promise<{ table: string; id: string }> }) {
  await connection();
  const { table: key, id } = await params;
  const table = adminTable(key);
  const pk = table ? parseRowId(table, id) : null;
  if (!table || !pk) notFound();
  const gate = await requireAdmin();
  if (!gate.user) redirect(`/login?next=/admin/tables/${key}/${id}`);
  if (!gate.allowed) return <p className="wb-page py-14">관리자 계정이 아닙니다.</p>;
  const admin = serviceClient();
  if (!admin) return <p className="wb-page py-14">서버 연결 정보가 없습니다.</p>;

  let query = admin.from(table.key).select("*");
  for (const [column, value] of Object.entries(pk)) query = query.eq(column, value);
  const { data, error } = await query.maybeSingle();
  if (error) return <p className="wb-page py-14">{error.message}</p>;
  if (!data) return <p className="wb-page py-14">항목이 없습니다.</p>;
  const row = data as unknown as Record<string, unknown>;
  const values = Object.fromEntries(table.fields.map((field) => [field.key, display(row[field.key])]));
  const deleted = Boolean(row.deleted_at);

  return (
    <main className="wb-page py-14">
      <p className="text-sm"><Link href={`/admin/tables/${table.key}`} className="underline">{table.label} 목록</Link></p>
      <h1 className="mt-3 text-3xl font-semibold">{table.label}</h1>
      <AdminEditor table={table.key} id={id} fields={table.fields} values={values} />
      <form action={deleteAdminRow} className="mt-8">
        <input type="hidden" name="table" value={table.key} />
        <input type="hidden" name="id" value={id} />
        {deleted && <input type="hidden" name="restore" value="1" />}
        <button type="submit" className="rounded-lg border border-red-300 px-4 py-2 text-sm text-red-700">
          {table.softDelete ? (deleted ? "되돌리기" : "삭제") : "삭제"}
        </button>
      </form>
    </main>
  );
}

function display(value: unknown) {
  if (value == null) return "";
  if (Array.isArray(value)) return value.join(", ");
  if (typeof value === "object") return JSON.stringify(value, null, 2);
  return String(value);
}
