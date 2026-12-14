"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin, serviceClient } from "@/lib/admin";
import {
  DEFAULT_NAV_HIGHLIGHTS,
  type NavHighlightTheme,
  type NavMenuKey,
} from "@/lib/nav-highlights";

export type NavHighlightInput = {
  menu_key: NavMenuKey;
  is_highlighted: boolean;
  badge_text: string;
  theme: NavHighlightTheme;
};

const VALID_KEYS = new Set<NavMenuKey>(DEFAULT_NAV_HIGHLIGHTS.map((item) => item.menu_key));
const VALID_THEMES = new Set<NavHighlightTheme>(["coral", "gold", "forest"]);

export async function saveNavHighlightsAction(
  items: NavHighlightInput[]
): Promise<{ ok: boolean; error?: string }> {
  const gate = await requireAdmin();
  if (!gate.user || !gate.allowed) {
    return { ok: false, error: "관리자 권한이 필요합니다." };
  }
  const db = serviceClient();
  if (!db) {
    return { ok: false, error: "데이터베이스 연결을 확인해 주세요." };
  }

  const now = new Date().toISOString();
  const labelByKey = new Map(DEFAULT_NAV_HIGHLIGHTS.map((d) => [d.menu_key, d]));

  const payload = items
    .filter((item) => VALID_KEYS.has(item.menu_key))
    .map((item) => {
      const def = labelByKey.get(item.menu_key)!;
      const theme: NavHighlightTheme = VALID_THEMES.has(item.theme) ? item.theme : def.theme;
      return {
        menu_key: item.menu_key,
        label: def.label,
        is_highlighted: Boolean(item.is_highlighted),
        badge_text: String(item.badge_text ?? "").trim().slice(0, 30),
        theme,
        sort_order: def.sort_order,
        updated_at: now,
      };
    });

  if (payload.length === 0) {
    return { ok: false, error: "저장할 메뉴 항목이 없습니다." };
  }

  const { error } = await db
    .from("site_nav_highlights")
    .upsert(payload, { onConflict: "menu_key" });

  if (error) {
    return { ok: false, error: error.message };
  }

  revalidatePath("/", "layout");
  revalidatePath("/admin/nav-highlights");
  return { ok: true };
}
