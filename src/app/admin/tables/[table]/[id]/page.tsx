import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { deleteAdminRow } from "@/app/admin/actions";
import { requireAdmin, serviceClient } from "@/lib/admin";
import { adminTable, parseRowId } from "@/lib/admin-tables";
import { AdminDenied, AdminNote, AdminOffline } from "../../../note";
import { loadErrorCopy, rowBits } from "../../../view";
import { AdminEditor } from "../editor";

export default function AdminRowPage({ params }: { params: Promise<{ table: string; id: string }> }) {
  return (
    <Suspense fallback={<p className="wb-admin-wait">항목을 준비하고 있습니다.</p>}>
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
  if (!gate.allowed) return <AdminDenied />;
  const admin = serviceClient();
  if (!admin) return <AdminOffline />;

  let query = admin.from(table.key).select("*");
  for (const [column, value] of Object.entries(pk)) query = query.eq(column, value);
  const { data, error } = await query.maybeSingle();
  const problem = loadErrorCopy(error, "item");
  if (problem) {
    return (
      <main className="wb-admin-page">
        <p className="wb-admin-kicker"><Link href={`/admin/tables/${table.key}`}>{table.label} 목록</Link></p>
        <h1>{table.label}</h1>
        <AdminNote title={problem.title} body={problem.body} />
      </main>
    );
  }
  if (!data) {
    return (
      <main className="wb-admin-page">
        <p className="wb-admin-kicker"><Link href={`/admin/tables/${table.key}`}>{table.label} 목록</Link></p>
        <h1>{table.label}</h1>
        <AdminNote title="항목이 없습니다" body="이미 지워졌거나 주소가 바뀌었을 수 있습니다. 목록으로 돌아가 주세요." />
      </main>
    );
  }

  const row = data as unknown as Record<string, unknown>;
  const values = Object.fromEntries(table.fields.map((field) => [field.key, display(row[field.key])]));
  const bits = rowBits(table, row);
  const deleted = Boolean(row.deleted_at);

  return (
    <main className="wb-admin-page">
      <p className="wb-admin-kicker"><Link href={`/admin/tables/${table.key}`}>{table.label} 목록</Link></p>
      <h1>{bits.lead}</h1>
      {(bits.pill || bits.deleted) && (
        <div className="wb-admin-row-pills wb-admin-detail-pills">
          {bits.pill && <span className={bits.pill.hot ? "wb-admin-pill is-hot" : "wb-admin-pill"}>{bits.pill.label}</span>}
          {bits.deleted && <span className="wb-admin-pill is-hot">삭제됨</span>}
        </div>
      )}
      {bits.meta.length > 0 && <p className="wb-admin-lede">{bits.meta.join(" · ")}</p>}
      <AdminEditor table={table.key} id={id} fields={table.fields} values={values} />
      <form action={deleteAdminRow} className="wb-admin-danger">
        <input type="hidden" name="table" value={table.key} />
        <input type="hidden" name="id" value={id} />
        {deleted && <input type="hidden" name="restore" value="1" />}
        <button type="submit" className={deleted ? "wb-admin-btn" : "wb-admin-btn is-ghost is-danger"}>
          {table.softDelete ? (deleted ? "되돌리기" : "삭제") : "삭제"}
        </button>
        <p>
          {table.softDelete
            ? (deleted ? "다시 일반 항목으로 되돌립니다." : "목록에서 흐리게 남고, 나중에 되돌릴 수 있습니다.")
            : "이 항목은 목록에서 바로 지워집니다."}
        </p>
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
