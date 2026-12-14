import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { toNavHighlightMap, type NavHighlightItem, type NavMenuKey } from "@/lib/nav-highlights";
import { Header, HeroHeader, type HeaderSessionState } from "./header";

async function loadHeaderServerData(): Promise<{
  session: HeaderSessionState;
  highlights: Record<NavMenuKey, NavHighlightItem>;
}> {
  const defaultHighlights = toNavHighlightMap();
  if (!isSupabaseConfigured()) {
    return { session: { status: "out" }, highlights: defaultHighlights };
  }
  try {
    await connection();
    const supabase = await createClient();
    const [{ data: { user } }, { data: navRows }] = await Promise.all([
      supabase.auth.getUser(),
      supabase
        .from("site_nav_highlights")
        .select("menu_key, label, is_highlighted, badge_text, theme, sort_order")
        .order("sort_order", { ascending: true }),
    ]);

    const highlights =
      navRows && navRows.length > 0
        ? toNavHighlightMap(navRows as Partial<NavHighlightItem>[])
        : defaultHighlights;

    if (!user) {
      return { session: { status: "out" }, highlights };
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    const profileRole = (profile?.role as string | null) ?? null;
    const role =
      profileRole === "admin" || user.app_metadata?.role === "admin"
        ? "admin"
        : profileRole === "client" || profileRole === "freelancer"
          ? profileRole
          : null;

    return { session: { status: "in", role }, highlights };
  } catch {
    return { session: { status: "out" }, highlights: defaultHighlights };
  }
}

export async function ServerHeader() {
  const { session, highlights } = await loadHeaderServerData();
  return <Header initialSession={session} initialHighlights={highlights} />;
}

export async function ServerHeroHeader() {
  const { session, highlights } = await loadHeaderServerData();
  return <HeroHeader initialSession={session} initialHighlights={highlights} />;
}
