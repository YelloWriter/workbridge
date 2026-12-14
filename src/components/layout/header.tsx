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
import "./shell.css";

type HeaderRole = UserRole | "admin";
type SessionState = { status: "out" } | { status: "in"; role: HeaderRole | null };
const GUIDE = [
  { href: "/help", label: "이용방법" }, { href: "/pricing", label: "요금표" },
  { href: "/reviews", label: "이용후기" }, { href: "/support", label: "고객센터" },
];

export function Header() {
  const pathname = usePathname();
  return pathname === "/" ? null : <SiteHeader />;
}

export function HeroHeader() {
  return <SiteHeader hero />;
}

function SiteHeader({ hero = false }: { hero?: boolean }) {
  const pathname = usePathname();
  const [session, setSession] = useState<SessionState>({ status: "out" });
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const closeMenu = () => setOpenPath(null);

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
          <Link
            href="/studio"
            onClick={closeMenu}
            aria-current={pathname.startsWith("/studio") ? "page" : undefined}
            className={`group relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-extrabold transition ${
              hero
                ? "border border-white/30 bg-white/15 text-white backdrop-blur-md hover:bg-white/25"
                : "border border-[#f3c4b9] bg-[#fff4f1] text-wb-coral hover:bg-[#fde8e3]"
            }`}
          >
            <span className="wb-animate-float pointer-events-none hidden whitespace-nowrap rounded-full bg-wb-coral px-2 py-0.5 text-[10px] font-extrabold leading-tight text-white shadow-sm md:absolute md:-top-4 md:left-1/2 md:inline-flex md:-translate-x-1/2">
              첫 런칭 팩 20% 할인
            </span>
            <span>AI 런칭 스튜디오</span>
            <span className="inline-flex rounded-full bg-wb-coral px-2 py-0.5 text-[10px] font-extrabold text-white md:hidden">
              20% 할인
            </span>
          </Link>
          <Link href="/projects" onClick={closeMenu} aria-current={pathname === "/projects" ? "page" : undefined}>프로젝트 찾기</Link>
          <Link href="/partners" onClick={closeMenu} aria-current={pathname === "/partners" ? "page" : undefined}>빌더 찾기</Link>
          <Link
            href="/builder-benefits"
            onClick={closeMenu}
            aria-current={pathname === "/builder-benefits" ? "page" : undefined}
            className={`group relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-extrabold transition ${
              hero
                ? "border border-[#f6c967]/50 bg-[#f6c967]/20 text-[#ffe6a8] backdrop-blur-md hover:bg-[#f6c967]/30"
                : "border border-[#ebd4a0] bg-[#fef8eb] text-[#9a6a1a] hover:bg-[#fcf0d5]"
            }`}
          >
            <span className="wb-animate-float pointer-events-none hidden whitespace-nowrap rounded-full bg-wb-forest px-2 py-0.5 text-[10px] font-extrabold leading-tight text-[#f6c967] shadow-sm md:absolute md:-top-4 md:left-1/2 md:inline-flex md:-translate-x-1/2">
              50% 페이백
            </span>
            <span>빌더 혜택</span>
            <span className="inline-flex rounded-full bg-wb-forest px-2 py-0.5 text-[10px] font-extrabold text-[#f6c967] md:hidden">
              50% 페이백
            </span>
          </Link>
          <details className="wb-shell-dropdown" key={`guide:${pathname}`}>
            <summary>이용 안내 <ChevronDown size={14} aria-hidden="true" /></summary>
            <div className="wb-shell-dropdownPanel">
              {GUIDE.map(link => <Link key={link.href} href={link.href} onClick={closeMenu}>{link.label}</Link>)}
              <Link href="/projects/similar" onClick={closeMenu}>비슷한 사례 찾기</Link>
            </div>
          </details>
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
