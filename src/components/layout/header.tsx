"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ChevronDown, Menu, X, UserRound } from "lucide-react";
import { signOut } from "@/app/(auth)/actions";
import { NotificationBellWidget } from "@/components/notifications/notification-bell-widget";
import { createClient } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/constants";
import { Brand } from "./brand";
import {
  NAV_HIGHLIGHT_STYLES,
  toNavHighlightMap,
  type NavHighlightItem,
  type NavMenuKey,
} from "@/lib/nav-highlights";
import "./shell.css";

type HeaderRole = UserRole | "admin";
export type HeaderSessionState = { status: "out" } | { status: "in"; role: HeaderRole | null };
const GUIDE = [
  { href: "/help", label: "이용방법" }, { href: "/pricing", label: "요금표" },
  { href: "/reviews", label: "이용후기" }, { href: "/support", label: "고객센터" },
];

type HeaderProps = {
  initialSession?: HeaderSessionState;
  initialHighlights?: Record<NavMenuKey, NavHighlightItem>;
};

export function Header({ initialSession, initialHighlights }: HeaderProps) {
  const pathname = usePathname();
  return pathname === "/" ? null : (
    <SiteHeader initialSession={initialSession} initialHighlights={initialHighlights} />
  );
}

export function HeroHeader({ initialSession, initialHighlights }: HeaderProps) {
  return <SiteHeader hero initialSession={initialSession} initialHighlights={initialHighlights} />;
}

function SiteHeader({
  hero = false,
  initialSession,
  initialHighlights,
}: {
  hero?: boolean;
  initialSession?: HeaderSessionState;
  initialHighlights?: Record<NavMenuKey, NavHighlightItem>;
}) {
  const pathname = usePathname();
  const [session, setSession] = useState<HeaderSessionState>(initialSession ?? { status: "out" });
  const [highlights, setHighlights] = useState<Record<NavMenuKey, NavHighlightItem>>(
    () => initialHighlights ?? toNavHighlightMap()
  );
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const closeMenu = () => setOpenPath(null);

  useEffect(() => {
    if (initialSession) setSession(initialSession);
  }, [initialSession]);

  useEffect(() => {
    if (initialHighlights) setHighlights(initialHighlights);
  }, [initialHighlights]);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;
    const supabase = createClient();
    let active = true;

    async function loadHighlights() {
      const { data } = await supabase
        .from("site_nav_highlights")
        .select("menu_key, label, is_highlighted, badge_text, theme, sort_order")
        .order("sort_order", { ascending: true });
      if (active && data && data.length > 0) {
        setHighlights(toNavHighlightMap(data as Partial<NavHighlightItem>[]));
      }
    }

    void loadHighlights();
    const onUpdated = () => {
      void loadHighlights();
    };
    window.addEventListener("wb:nav-highlights-updated", onUpdated);
    return () => {
      active = false;
      window.removeEventListener("wb:nav-highlights-updated", onUpdated);
    };
  }, [pathname]);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) return;
    const supabase = createClient();
    let active = true;
    let revision = 0;
    async function updateSession() {
      const current = ++revision;
      const { data: { user } } = await supabase.auth.getUser();
      if (!active || current !== revision) return;
      if (!user) { setSession({ status: "out" }); return; }
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
      const profileRole = (profile?.role as string | null) ?? null;
      const role: HeaderRole | null = profileRole === "admin" || user.app_metadata?.role === "admin"
        ? "admin"
        : profileRole === "client" || profileRole === "freelancer"
          ? profileRole
          : null;
      if (active && current === revision) setSession({ status: "in", role });
    }
    void updateSession();
    return () => { active = false; };
  }, [pathname]);

  const workspace = session.status === "in" ? [
    ...(session.role === null ? [{ href: "/onboarding/role", label: "역할 선택" }] : []),
    ...(session.role === "client" ? [{ href: "/me/projects", label: "내 프로젝트" }] : []),
    ...(session.role === "freelancer" ? [
      { href: "/me/applications", label: "내 지원 현황" }, { href: "/me/requests", label: "받은 지원 요청" },
      { href: "/me/bookmarks", label: "북마크" },
    ] : []),
    ...(session.role ? [{ href: "/meetings", label: "미팅" }, { href: "/contracts", label: "내 계약" },
      ...(session.role === "client" || session.role === "freelancer" ? [{ href: "/payments/history", label: session.role === "freelancer" ? "정산 내역" : "결제 내역" }] : []),
      { href: "/me/profile", label: "내 프로필" }, { href: "/me/account", label: "계정 설정" }] : []),
    ...(session.role === "admin" ? [{ href: "/admin", label: "관리자 콘솔" }] : []),
  ] : [];

  return <header className={`wb-shell-header ${hero ? "wb-shell-headerHero" : ""}`}>
    <a href={hero ? "#home-title" : "#main-content"} className="wb-shell-skipLink">본문으로 바로가기</a>
    <div className="wb-shell-headerInner">
      <Brand light={hero} onNavigate={closeMenu} />
      <button className="wb-shell-menuToggle" type="button" aria-label={open ? "메뉴 닫기" : "메뉴 열기"} aria-controls="site-header-nav" aria-expanded={open}
        onClick={() => setOpenPath(open ? null : pathname)}>{open ? <X size={23} /> : <Menu size={23} />}</button>
      <div id="site-header-nav" className={`wb-shell-navigation ${open ? "wb-shell-navigationOpen" : ""}`}>
        <nav aria-label="주 메뉴" className="wb-shell-primaryNav">
          {(
            [
              { key: "studio" as const, href: "/studio", label: "AI 런칭 스튜디오", active: pathname.startsWith("/studio") },
              { key: "projects" as const, href: "/projects", label: "프로젝트 찾기", active: pathname === "/projects" },
              { key: "partners" as const, href: "/partners", label: "빌더 찾기", active: pathname === "/partners" },
              { key: "builder_benefits" as const, href: "/builder-benefits", label: "빌더 혜택", active: pathname === "/builder-benefits" },
            ]
          ).map((navItem) => {
            const hl = highlights[navItem.key];
            if (hl?.is_highlighted) {
              const style = NAV_HIGHLIGHT_STYLES[hl.theme];
              const badge = hl.badge_text.trim();
              return (
                <Link
                  key={navItem.key}
                  href={navItem.href}
                  onClick={closeMenu}
                  aria-current={navItem.active ? "page" : undefined}
                  className={`wb-nav-pill group relative inline-flex items-center gap-1.5 rounded-full font-extrabold transition ${
                    hero ? style.heroPill : style.lightPill
                  }`}
                >
                  {badge && (
                    <span
                      className={`wb-animate-float pointer-events-none hidden whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold leading-tight shadow-sm md:absolute md:-bottom-5 md:left-1/2 md:inline-flex md:-translate-x-1/2 ${style.badge}`}
                    >
                      {badge}
                    </span>
                  )}
                  <span>{navItem.label}</span>
                  {badge && (
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold md:hidden ${style.badge}`}
                    >
                      {badge}
                    </span>
                  )}
                </Link>
              );
            }
            return (
              <Link
                key={navItem.key}
                href={navItem.href}
                onClick={closeMenu}
                aria-current={navItem.active ? "page" : undefined}
              >
                {navItem.label}
              </Link>
            );
          })}
          {(() => {
            const guideHl = highlights.guide;
            const guideStyle = NAV_HIGHLIGHT_STYLES[guideHl.theme];
            const guideBadge = guideHl.badge_text.trim();
            return (
              <details className="wb-shell-dropdown" key={`guide:${pathname}`}>
                <summary
                  className={
                    guideHl.is_highlighted
                      ? `wb-nav-pill relative inline-flex items-center gap-1.5 rounded-full font-extrabold transition ${
                          hero ? guideStyle.heroPill : guideStyle.lightPill
                        }`
                      : undefined
                  }
                >
                  {guideHl.is_highlighted && guideBadge && (
                    <span
                      className={`wb-animate-float pointer-events-none hidden whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold leading-tight shadow-sm md:absolute md:-bottom-5 md:left-1/2 md:inline-flex md:-translate-x-1/2 ${guideStyle.badge}`}
                    >
                      {guideBadge}
                    </span>
                  )}
                  <span>이용 안내</span>
                  <ChevronDown size={14} aria-hidden="true" />
                  {guideHl.is_highlighted && guideBadge && (
                    <span
                      className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-extrabold md:hidden ${guideStyle.badge}`}
                    >
                      {guideBadge}
                    </span>
                  )}
                </summary>
                <div className="wb-shell-dropdownPanel">
                  {GUIDE.map(link => <Link key={link.href} href={link.href} onClick={closeMenu}>{link.label}</Link>)}
                  <Link href="/projects/similar" onClick={closeMenu}>비슷한 사례 찾기</Link>
                </div>
              </details>
            );
          })()}
        </nav>
        <div className="wb-shell-accountNav">
          {session.status === "in" ? <>
            <details className="wb-shell-dropdown" key={`workspace:${pathname}`}>
              <summary><UserRound size={16} aria-hidden="true" /> 내 작업공간 <ChevronDown size={14} aria-hidden="true" /></summary>
              <div className="wb-shell-dropdownPanel wb-shell-workspacePanel">
                {workspace.map(link => <Link key={link.href} href={link.href} onClick={closeMenu}>{link.label}</Link>)}
                <form action={signOut}><button type="submit">로그아웃</button></form>
              </div>
            </details>
            {session.role && <div data-slot="header-notifications" aria-label="알림" className="wb-shell-bell"><NotificationBellWidget /></div>}
            <Link href={session.role === "freelancer" ? "/me/applications" : "/studio"} className="wb-shell-headerCta" onClick={closeMenu}>
              {session.role === "freelancer" ? "내 지원 현황" : "시작하기"}
            </Link>
          </> : <>
            <Link href="/login" className="wb-shell-login" onClick={closeMenu}>로그인</Link>
            <Link href="/studio" className="wb-shell-headerCta" onClick={closeMenu}>시작하기</Link>
          </>}
        </div>
      </div>
    </div>
  </header>;
}
