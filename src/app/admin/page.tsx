import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { ADMIN_TABLES } from "@/lib/admin-tables";
import { AdminDenied } from "./note";
import { TABLE_HINT } from "./view";

export default function AdminHomePage() {
  return (
    <Suspense fallback={<p className="wb-admin-wait">관리 목록을 준비하고 있습니다.</p>}>
      <AdminHome />
    </Suspense>
  );
}

async function AdminHome() {
  await connection();
  const { user, allowed } = await requireAdmin();
  if (!user) redirect("/login?next=/admin");
  if (!allowed) return <AdminDenied />;

  const groups = [...new Set(ADMIN_TABLES.map((table) => table.group))];
  return (
    <main className="wb-admin-page">
      <p className="wb-admin-kicker">WorkBridge</p>
      <h1>관리</h1>
      <section className="wb-admin-section" aria-label="마케팅 · 팝업">
        <h2>마케팅 · 팝업</h2>
        <ul className="wb-admin-grid">
          <li>
            <Link href="/admin/popups" className="wb-admin-card">
              <span className="wb-admin-card-label">메인 팝업 관리</span>
              <span className="wb-admin-card-hint">메인 페이지 이벤트·프로모션 팝업 등록 및 게시 ON/OFF</span>
            </Link>
          </li>
        </ul>
      </section>
      {groups.map((group) => (
        <section key={group} className="wb-admin-section" aria-label={group}>
          <h2>{group}</h2>
          <ul className="wb-admin-grid">
            {ADMIN_TABLES.filter((table) => table.group === group).map((table) => (
              <li key={table.key}>
                <Link href={`/admin/tables/${table.key}`} className="wb-admin-card">
                  <span className="wb-admin-card-label">{table.label}</span>
                  <span className="wb-admin-card-hint">{TABLE_HINT[table.key] ?? table.group}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  );
}
