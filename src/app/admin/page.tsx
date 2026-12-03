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
      <p className="wb-admin-lede">
        회원, 프로젝트, 지원, 계약, 결제를 나누어 보여 줍니다. 한 목록은 최근 50건까지이고, 지운 항목은 흐리게 남습니다. 비밀번호와 비밀 키는 여기 없습니다.
      </p>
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
