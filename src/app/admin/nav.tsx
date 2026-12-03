"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ADMIN_TABLES } from "@/lib/admin-tables";

export function AdminNav() {
  const pathname = usePathname();
  const groups = [...new Set(ADMIN_TABLES.map((table) => table.group))];

  return (
    <nav className="wb-admin-nav" aria-label="관리 메뉴">
      <p className="wb-admin-brand">관리 콘솔</p>
      <Link
        href="/admin"
        className={pathname === "/admin" ? "wb-admin-home is-active" : "wb-admin-home"}
        aria-current={pathname === "/admin" ? "page" : undefined}
      >
        전체
      </Link>
      {groups.map((group) => (
        <div key={group} className="wb-admin-group">
          <p className="wb-admin-group-label">{group}</p>
          <ul>
            {ADMIN_TABLES.filter((table) => table.group === group).map((table) => {
              const href = `/admin/tables/${table.key}`;
              const active = pathname === href || pathname.startsWith(`${href}/`);
              return (
                <li key={table.key}>
                  <Link href={href} className={active ? "is-active" : undefined} aria-current={active ? "page" : undefined}>
                    {table.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
