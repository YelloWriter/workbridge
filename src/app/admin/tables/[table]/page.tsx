import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin, serviceClient } from "@/lib/admin";
import { adminTable, rowId } from "@/lib/admin-tables";
import { AdminDenied, AdminNote, AdminOffline } from "../../note";
import { loadErrorCopy, rowBits } from "../../view";

export default function AdminTablePage({
  params, searchParams,
}: {
  params: Promise<{ table: string }>;
  searchParams: Promise<{ status?: string }>;
}) {
  return (
    <Suspense fallback={<p className="wb-admin-wait">목록을 준비하고 있습니다.</p>}>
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
  if (!gate.allowed) return <AdminDenied />;
  const admin = serviceClient();
  if (!admin) return <AdminOffline />;

  const columns = [...new Set([...table.pk, ...table.list, "created_at", table.softDelete ? "deleted_at" : ""].filter(Boolean))];
  let query = admin.from(table.key).select(columns.join(",")).order(table.order, { ascending: false }).limit(50);
  if (status) query = query.eq("status", status);
  const { data, error } = await query;
  const problem = loadErrorCopy(error, "list");
  const rows = (problem ? [] : (data ?? [])) as unknown as Record<string, unknown>[];
  const statusField = table.fields.find((field) => field.key === "status");

  return (
    <main className="wb-admin-page">
      <p className="wb-admin-kicker">{table.group}</p>
      <h1>{table.label}</h1>
      <p className="wb-admin-lede">
        {status
          ? "선택한 상태의 최근 50건까지 보여 줍니다. 시간은 서울 기준이고, 지운 행은 흐리게 남습니다."
          : "최근 50건까지 보여 줍니다. 시간은 서울 기준이고, 지운 행은 흐리게 남습니다."}
      </p>
      {statusField && !problem && (
        <div className="wb-admin-filters" aria-label="상태">
          <Link href={`/admin/tables/${table.key}`} className={status ? undefined : "is-active"}>전체</Link>
          {statusField.options?.filter((option) => option.value).map((option) => (
            <Link
              key={option.value}
              href={`/admin/tables/${table.key}?status=${encodeURIComponent(option.value)}`}
              className={status === option.value ? "is-active" : undefined}
            >
              {option.label}
            </Link>
          ))}
        </div>
      )}
      {problem && <AdminNote title={problem.title} body={problem.body} />}
      {!problem && rows.length === 0 && <p className="wb-admin-empty">표시할 항목이 없습니다.</p>}
      {!problem && rows.length > 0 && (
        <ul className="wb-admin-list">
          {rows.map((row) => {
            const id = rowId(table, row);
            const bits = rowBits(table, row);
            return (
              <li key={id}>
                <Link href={`/admin/tables/${table.key}/${id}`} className={bits.deleted ? "wb-admin-row is-deleted" : "wb-admin-row"}>
                  <span className="wb-admin-row-copy">
                    <span className="wb-admin-lead">{bits.lead}</span>
                    {bits.meta.length > 0 && <span className="wb-admin-meta">{bits.meta.join(" · ")}</span>}
                  </span>
                  {(bits.pill || bits.deleted) && (
                    <span className="wb-admin-row-pills">
                      {bits.pill && <span className={bits.pill.hot ? "wb-admin-pill is-hot" : "wb-admin-pill"}>{bits.pill.label}</span>}
                      {bits.deleted && <span className="wb-admin-pill is-hot">삭제됨</span>}
                    </span>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
