import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { requireAdmin, serviceClient } from "@/lib/admin";
import {
  DEFAULT_NAV_HIGHLIGHTS,
  toNavHighlightMap,
  type NavHighlightItem,
} from "@/lib/nav-highlights";
import { AdminDenied } from "../note";
import { NavHighlightsEditor } from "./editor";

export default function AdminNavHighlightsPage() {
  return (
    <Suspense fallback={<p className="wb-admin-wait">상단 메뉴 강조 설정을 불러오고 있습니다.</p>}>
      <AdminNavHighlightsContent />
    </Suspense>
  );
}

async function AdminNavHighlightsContent() {
  await connection();
  const { user, allowed } = await requireAdmin();
  if (!user) redirect("/login?next=/admin/nav-highlights");
  if (!allowed) return <AdminDenied />;

  const db = serviceClient();
  const { data } = db
    ? await db
        .from("site_nav_highlights")
        .select("menu_key, label, is_highlighted, badge_text, theme, sort_order")
        .order("sort_order", { ascending: true })
    : { data: null };

  const map = toNavHighlightMap((data as Partial<NavHighlightItem>[] | null) ?? null);
  const items = DEFAULT_NAV_HIGHLIGHTS.map((def) => map[def.menu_key]);

  return (
    <main className="wb-admin-page space-y-6">
      <div>
        <p className="wb-admin-kicker">마케팅 · 팝업</p>
        <h1>상단 메뉴 강조 태그</h1>
        <p className="mt-2 text-sm text-slate-600">
          상단 네비게이션 메뉴별로 강조 표시 여부와 말풍선 태그 문구를 설정하면 사이트 전체에 바로 반영됩니다.
        </p>
      </div>

      <NavHighlightsEditor initialItems={items} />
    </main>
  );
}
