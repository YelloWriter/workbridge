import Link from "next/link";
import type { ReactNode } from "react";

export function Section({
  title,
  description,
  role = "freelancer",
  children,
}: {
  title: string;
  description: string;
  role?: "client" | "freelancer";
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:py-14">
      <nav aria-label="지원 메뉴" className="mb-8 inline-flex flex-wrap gap-2 rounded-full border border-wb-line bg-wb-cream p-1.5 text-xs font-semibold text-wb-muted">
        {role === "client" ? (
          <>
            <Link href="/me/projects" className="rounded-full px-3.5 py-1.5 transition hover:bg-white hover:text-wb-ink">내 프로젝트</Link>
            <Link href="/contracts" className="rounded-full px-3.5 py-1.5 transition hover:bg-white hover:text-wb-ink">계약 목록</Link>
            <Link href="/notifications" className="rounded-full px-3.5 py-1.5 transition hover:bg-white hover:text-wb-ink">알림</Link>
          </>
        ) : (
          <>
            <Link href="/projects" className="rounded-full px-3.5 py-1.5 transition hover:bg-white hover:text-wb-ink">프로젝트 찾기</Link>
            <Link href="/me/applications" className="rounded-full px-3.5 py-1.5 transition hover:bg-white hover:text-wb-ink">내 지원 현황</Link>
            <Link href="/notifications" className="rounded-full px-3.5 py-1.5 transition hover:bg-white hover:text-wb-ink">알림</Link>
          </>
        )}
      </nav>
      <div className="mb-8 border-b border-wb-line pb-6">
        <p className="mb-2 inline-flex rounded-full bg-wb-cream px-3 py-1 text-xs font-semibold text-wb-coral">WorkBridge</p>
        <h1 className="text-2xl font-bold tracking-tight text-wb-ink sm:text-3xl">{title}</h1>
        <p className="mt-2.5 max-w-2xl text-sm leading-6 text-wb-muted">{description}</p>
      </div>
      {children}
    </main>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-2xl border border-wb-line bg-wb-cream p-5 text-sm leading-7 text-wb-ink">
      {children}
    </p>
  );
}

export function SetupNotice() {
  return <Notice>서비스 연결을 준비하고 있습니다. Supabase 연결 정보와 팀 공용 DB가 준비되면 이용할 수 있습니다.</Notice>;
}

export const inputClass =
  "mt-2 w-full rounded-xl border border-wb-line bg-white px-4 py-3 text-sm text-wb-ink placeholder:text-wb-muted/70 transition focus:border-wb-coral focus:outline-2 focus:outline-wb-coral/25";
export const buttonClass =
  "inline-flex items-center justify-center rounded-full bg-wb-coral px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-wb-coral-hover disabled:cursor-wait disabled:opacity-50";
