"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { signOut } from "@/app/(auth)/actions";
import { NotificationBellWidget } from "@/components/notifications/notification-bell-widget";
import { createClient } from "@/lib/supabase/client";

type SessionState = { status: "out" } | { status: "in"; role: string | null };

const GUIDE = [
  { href: "/help", label: "이용방법" },
  { href: "/pricing", label: "요금표" },
  { href: "/support", label: "고객센터" },
  { href: "/reviews", label: "이용후기" },
];

export function Header() {
  const pathname = usePathname();
  const [session, setSession] = useState<SessionState>({ status: "out" });
  const [openPath, setOpenPath] = useState<string | null>(null);
  const open = openPath === pathname;
  const closeMenu = () => setOpenPath(null);

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
      return;
    }
    const supabase = createClient();
    let ignore = false;
    supabase.auth.getUser().then(async ({ data }) => {
      if (ignore) return;
      if (!data.user) {
        setSession({ status: "out" });
        return;
      }
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", data.user.id).maybeSingle();
      const profileRole = (profile?.role as string | null) ?? null;
      const role = profileRole === "admin" || data.user.app_metadata?.role === "admin" ? "admin" : profileRole;
      if (!ignore) setSession({ status: "in", role });
    });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-wb-line bg-white/95 backdrop-blur relative">
      <div className="wb-page flex min-h-[var(--wb-header)] items-center justify-between gap-4 py-3">
        <Link href="/" onClick={closeMenu} className="text-lg font-semibold tracking-tight text-wb-ink">
          WorkBridge
        </Link>
        <button
          type="button"
          className="rounded-lg border border-wb-line px-3 py-2 text-sm text-wb-ink md:hidden"
          aria-expanded={open}
          onClick={() => setOpenPath(open ? null : pathname)}
        >
          메뉴
        </button>
        <div
          id="site-header-nav"
          className={`${open ? "absolute inset-x-0 top-full border-b border-wb-line bg-white px-5 py-4" : "hidden"} md:static md:block md:border-0 md:bg-transparent md:p-0`}
        >
          {session.status === "in" ? (
            <LoggedInLinks role={session.role} onNavigate={closeMenu} />
          ) : (
            <LoggedOutLinks onNavigate={closeMenu} />
          )}
        </div>
      </div>
    </header>
  );
}

function LoggedOutLinks({ onNavigate }: { onNavigate: () => void }) {
  return (
    <nav aria-label="로그인 전 메뉴" className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-end">
      <TextLink href="/projects" onNavigate={onNavigate}>프로젝트 찾기</TextLink>
      <TextLink href="/projects/similar" onNavigate={onNavigate}>비슷한 사례</TextLink>
      <TextLink href="/partners" onNavigate={onNavigate}>파트너</TextLink>
      {GUIDE.map((link) => (
        <TextLink key={link.href} href={link.href} onNavigate={onNavigate}>
          {link.label}
        </TextLink>
      ))}
      <TextLink href="/forgot-password" onNavigate={onNavigate}>비밀번호 찾기</TextLink>
      <TextLink href="/signup" onNavigate={onNavigate}>회원가입</TextLink>
      <Link href="/login" onClick={onNavigate} className="rounded-lg bg-slate-900 px-3 py-2 text-center text-sm text-white hover:bg-slate-700">
        로그인
      </Link>
    </nav>
  );
}

function LoggedInLinks({ role, onNavigate }: { role: string | null; onNavigate: () => void }) {
  return (
    <nav aria-label="로그인 후 메뉴" className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-end">
      <TextLink href="/projects" onNavigate={onNavigate}>프로젝트 찾기</TextLink>
      {role && <TextLink href="/projects/similar" onNavigate={onNavigate}>비슷한 사례</TextLink>}
      <TextLink href="/partners" onNavigate={onNavigate}>파트너</TextLink>
      {role === null && <TextLink href="/onboarding/role" onNavigate={onNavigate}>역할 선택</TextLink>}
      {role === "client" && (
        <>
          <TextLink href="/projects/new" onNavigate={onNavigate}>프로젝트 등록</TextLink>
          <TextLink href="/me/projects" onNavigate={onNavigate}>내 프로젝트</TextLink>
        </>
      )}
      {role === "freelancer" && (
        <>
          <TextLink href="/me/applications" onNavigate={onNavigate}>내 지원 현황</TextLink>
          <TextLink href="/me/requests" onNavigate={onNavigate}>지원 요청</TextLink>
          <TextLink href="/me/bookmarks" onNavigate={onNavigate}>북마크</TextLink>
        </>
      )}
      {role && (
        <>
          <TextLink href="/meetings" onNavigate={onNavigate}>미팅</TextLink>
          <TextLink href="/contracts" onNavigate={onNavigate}>내 계약</TextLink>
          {role === "client" && <TextLink href="/payments/history" onNavigate={onNavigate}>결제 내역</TextLink>}
          <div data-slot="header-notifications" aria-label="알림">
            <NotificationBellWidget />
          </div>
        </>
      )}
      {role && (
        <>
          <TextLink href="/me/profile" onNavigate={onNavigate}>내 프로필</TextLink>
          <TextLink href="/me/account" onNavigate={onNavigate}>계정</TextLink>
          {GUIDE.map((link) => (
            <TextLink key={link.href} href={link.href} onNavigate={onNavigate}>
              {link.label}
            </TextLink>
          ))}
        </>
      )}
      {role === "admin" && (
        <Link href="/admin" onClick={onNavigate} className="rounded-lg border border-slate-900 px-3 py-2 text-center text-sm font-medium text-slate-900 hover:bg-slate-50">
          관리자 콘솔
        </Link>
      )}
      <form action={signOut}>
        <button type="submit" className="rounded-lg bg-slate-900 px-3 py-2 text-center text-sm text-white hover:bg-slate-700">
          로그아웃
        </button>
      </form>
    </nav>
  );
}

function TextLink({ href, children, onNavigate }: { href: string; children: string; onNavigate: () => void }) {
  return (
    <Link href={href} onClick={onNavigate} className="text-sm text-wb-ink hover:underline">
      {children}
    </Link>
  );
}
