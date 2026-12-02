"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { signOut } from "@/app/(auth)/actions";
import { NotificationBellWidget } from "@/components/notifications/notification-bell-widget";
import { createClient } from "@/lib/supabase/client";
import type { UserRole } from "@/lib/constants";

type SessionState = { status: "out" } | { status: "in"; role: UserRole | null };

const GUIDE = [
  { href: "/help", label: "이용방법" },
  { href: "/pricing", label: "요금표" },
  { href: "/support", label: "고객센터" },
];

export function Header() {
  const [session, setSession] = useState<SessionState>({ status: "out" });
  const [open, setOpen] = useState(false);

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
      if (!ignore) setSession({ status: "in", role: (profile?.role as UserRole | null) ?? null });
    });
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-wb-line bg-white/95 backdrop-blur relative">
      <div className="wb-page flex min-h-[var(--wb-header)] items-center justify-between gap-4 py-3">
        <Link href="/" className="text-lg font-semibold tracking-tight text-wb-ink">
          WorkBridge
        </Link>
        <button
          type="button"
          className="rounded-lg border border-wb-line px-3 py-2 text-sm text-wb-ink md:hidden"
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          메뉴
        </button>
        <div
          id="site-header-nav"
          className={`${open ? "absolute inset-x-0 top-full border-b border-wb-line bg-white px-5 py-4" : "hidden"} md:static md:block md:border-0 md:bg-transparent md:p-0`}
        >
          {session.status === "in" ? <LoggedInLinks role={session.role} /> : <LoggedOutLinks />}
        </div>
      </div>
    </header>
  );
}

function LoggedOutLinks() {
  return (
    <nav aria-label="로그인 전 메뉴" className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-end">
      <TextLink href="/projects">프로젝트 찾기</TextLink>
      <TextLink href="/projects/similar">비슷한 사례</TextLink>
      <TextLink href="/partners">파트너</TextLink>
      {GUIDE.map((link) => (
        <TextLink key={link.href} href={link.href}>
          {link.label}
        </TextLink>
      ))}
      <TextLink href="/forgot-password">비밀번호 찾기</TextLink>
      <TextLink href="/signup">회원가입</TextLink>
      <Link href="/login" className="rounded-lg bg-slate-900 px-3 py-2 text-center text-sm text-white hover:bg-slate-700">
        로그인
      </Link>
    </nav>
  );
}

function LoggedInLinks({ role }: { role: UserRole | null }) {
  return (
    <nav aria-label="로그인 후 메뉴" className="flex flex-col gap-3 md:flex-row md:flex-wrap md:items-center md:justify-end">
      <TextLink href="/projects">프로젝트 찾기</TextLink>
      {role && <TextLink href="/projects/similar">비슷한 사례</TextLink>}
      <TextLink href="/partners">파트너</TextLink>
      {role === null && <TextLink href="/onboarding/role">역할 선택</TextLink>}
      {role === "client" && (
        <>
          <TextLink href="/projects/new">프로젝트 등록</TextLink>
          <TextLink href="/me/projects">내 프로젝트</TextLink>
        </>
      )}
      {role === "freelancer" && (
        <>
          <TextLink href="/me/applications">내 지원 현황</TextLink>
          <TextLink href="/me/requests">지원 요청</TextLink>
          <TextLink href="/me/bookmarks">북마크</TextLink>
        </>
      )}
      {role && (
        <>
          <TextLink href="/contracts">내 계약</TextLink>
          {role === "client" && <TextLink href="/payments/history">결제 내역</TextLink>}
          <div data-slot="header-notifications" aria-label="알림">
            <NotificationBellWidget />
          </div>
        </>
      )}
      {role && (
        <>
          <TextLink href="/me/profile">내 프로필</TextLink>
          <TextLink href="/me/account">계정</TextLink>
          {GUIDE.map((link) => (
            <TextLink key={link.href} href={link.href}>
              {link.label}
            </TextLink>
          ))}
        </>
      )}
      <form action={signOut}>
        <button type="submit" className="text-left text-sm text-wb-ink hover:underline">
          로그아웃
        </button>
      </form>
    </nav>
  );
}

function TextLink({ href, children }: { href: string; children: string }) {
  return (
    <Link href={href} className="text-sm text-wb-ink hover:underline">
      {children}
    </Link>
  );
}
