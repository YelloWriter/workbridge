export type NavMenuKey = "studio" | "projects" | "partners" | "builder_benefits" | "guide";
export type NavHighlightTheme = "coral" | "gold" | "forest";

export type NavHighlightItem = {
  menu_key: NavMenuKey;
  label: string;
  is_highlighted: boolean;
  badge_text: string;
  theme: NavHighlightTheme;
  sort_order: number;
};

export const DEFAULT_NAV_HIGHLIGHTS: NavHighlightItem[] = [
  {
    menu_key: "studio",
    label: "AI 런칭 스튜디오",
    is_highlighted: true,
    badge_text: "첫 런칭 팩 20% 할인",
    theme: "coral",
    sort_order: 1,
  },
  {
    menu_key: "projects",
    label: "프로젝트 찾기",
    is_highlighted: false,
    badge_text: "",
    theme: "coral",
    sort_order: 2,
  },
  {
    menu_key: "partners",
    label: "빌더 찾기",
    is_highlighted: false,
    badge_text: "",
    theme: "coral",
    sort_order: 3,
  },
  {
    menu_key: "builder_benefits",
    label: "빌더 혜택",
    is_highlighted: true,
    badge_text: "50% 페이백",
    theme: "gold",
    sort_order: 4,
  },
  {
    menu_key: "guide",
    label: "이용 안내",
    is_highlighted: false,
    badge_text: "",
    theme: "forest",
    sort_order: 5,
  },
];

export const NAV_HIGHLIGHT_STYLES: Record<
  NavHighlightTheme,
  {
    name: string;
    heroPill: string;
    lightPill: string;
    badge: string;
  }
> = {
  coral: {
    name: "코랄 (기본 강조)",
    heroPill: "border border-white/30 bg-white/15 text-white backdrop-blur-md hover:bg-white/25",
    lightPill: "border border-[#f3c4b9] bg-[#fff4f1] text-wb-coral hover:bg-[#fde8e3]",
    badge: "bg-wb-coral text-white",
  },
  gold: {
    name: "골드 (혜택 강조)",
    heroPill: "border border-[#f6c967]/50 bg-[#f6c967]/20 text-[#ffe6a8] backdrop-blur-md hover:bg-[#f6c967]/30",
    lightPill: "border border-[#ebd4a0] bg-[#fef8eb] text-[#9a6a1a] hover:bg-[#fcf0d5]",
    badge: "bg-wb-forest text-[#f6c967]",
  },
  forest: {
    name: "포레스트 (다크 강조)",
    heroPill: "border border-emerald-300/40 bg-emerald-950/50 text-emerald-100 backdrop-blur-md hover:bg-emerald-950/70",
    lightPill: "border border-[#c7d6cb] bg-[#f1f6f2] text-wb-forest hover:bg-[#e5efe7]",
    badge: "bg-wb-forest text-white",
  },
};

export function toNavHighlightMap(
  rows?: Partial<NavHighlightItem>[] | null
): Record<NavMenuKey, NavHighlightItem> {
  const map = {} as Record<NavMenuKey, NavHighlightItem>;
  for (const def of DEFAULT_NAV_HIGHLIGHTS) {
    map[def.menu_key] = { ...def };
  }
  if (!rows) return map;
  for (const row of rows) {
    const key = row.menu_key as NavMenuKey | undefined;
    if (!key || !(key in map)) continue;
    const theme: NavHighlightTheme =
      row.theme === "coral" || row.theme === "gold" || row.theme === "forest"
        ? row.theme
        : map[key].theme;
    map[key] = {
      ...map[key],
      label: typeof row.label === "string" && row.label.trim() ? row.label.trim() : map[key].label,
      is_highlighted: Boolean(row.is_highlighted),
      badge_text: typeof row.badge_text === "string" ? row.badge_text.trim().slice(0, 30) : "",
      theme,
      sort_order: typeof row.sort_order === "number" ? row.sort_order : map[key].sort_order,
    };
  }
  return map;
}
