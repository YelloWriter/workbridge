"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { ADMIN_TABLES } from "@/lib/admin-tables";

type NavGroup = {
  name: string;
  items: { key: string; label: string; href: string }[];
};

export function AdminNav() {
  const pathname = usePathname();

  const tableGroups: NavGroup[] = [...new Set(ADMIN_TABLES.map((t) => t.group))].map((group) => ({
    name: group,
    items: ADMIN_TABLES.filter((t) => t.group === group).map((t) => ({
      key: t.key,
      label: t.label,
      href: `/admin/tables/${t.key}`,
    })),
  }));

  const navGroups: NavGroup[] = [
    {
      name: "마케팅 · 팝업",
      items: [
        { key: "popups", label: "메인 팝업 관리", href: "/admin/popups" },
        { key: "nav-highlights", label: "상단 메뉴 강조 태그", href: "/admin/nav-highlights" },
      ],
    },
    ...tableGroups,
  ];

  // Open the group matching the active route by default (or "마케팅 · 팝업" on /admin)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    let matched = false;
    for (const group of navGroups) {
      const hasActive = group.items.some(
        (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
      );
      if (hasActive) {
        initial[group.name] = true;
        matched = true;
      }
    }
    if (!matched) {
      initial["마케팅 · 팝업"] = true;
    }
    return initial;
  });

  function toggleGroup(name: string) {
    setOpenGroups((prev) => ({ ...prev, [name]: !prev[name] }));
  }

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

      {navGroups.map((group) => {
        const isOpen = Boolean(openGroups[group.name]);
        return (
          <div key={group.name} className="wb-admin-group">
            <button
              type="button"
              onClick={() => toggleGroup(group.name)}
              aria-expanded={isOpen}
              className="wb-admin-group-toggle"
            >
              <span>{group.name}</span>
              <ChevronDown
                size={14}
                aria-hidden="true"
                className={`wb-admin-chevron ${isOpen ? "is-open" : ""}`}
              />
            </button>
            {isOpen && (
              <ul className="wb-admin-group-list">
                {group.items.map((item) => {
                  const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <li key={item.key}>
                      <Link
                        href={item.href}
                        className={active ? "is-active" : undefined}
                        aria-current={active ? "page" : undefined}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        );
      })}
    </nav>
  );
}
