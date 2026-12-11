import Link from "next/link";
import type { ReactNode } from "react";
import { ProjectDetailLink } from "./project-detail-link";
import {
  currentTime, displayStatusLabels, formatDate, isNew, listHref, money, remainingText, PAGE_SIZE,
  type DisplayStatus, type ListParams, type Project,
} from "./model";

// 3번 화면(지원·알림)과 같은 색·모양을 씁니다. (teal 강조, slate 글자)
export const inputClass = "mt-2 w-full rounded-lg border border-slate-300 bg-background p-3 focus:outline-2 focus:outline-teal-600";
export const buttonClass = "inline-flex items-center justify-center rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900 disabled:cursor-wait disabled:opacity-50";
export const subButtonClass = "inline-flex items-center justify-center rounded-lg border border-slate-300 bg-background px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-50";
export const dangerButtonClass = "inline-flex items-center justify-center rounded-lg border border-red-300 px-4 py-2.5 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:cursor-wait disabled:opacity-50";

export function PageShell({ title, description, actions, children }: { title: string; description?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-5xl px-5 py-10 sm:py-14">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-sm font-semibold text-teal-700">WorkBridge</p>
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          {description && <p className="mt-3 text-slate-600">{description}</p>}
        </div>
        {actions}
      </div>
      {children}
    </main>
  );
}

export function Notice({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "preview" }) {
  const color = tone === "preview" ? "border-amber-300 bg-amber-50 text-amber-900" : "border-slate-200 bg-slate-50 text-slate-700";
  return <p role="status" className={`rounded-xl border p-5 text-sm leading-7 ${color}`}>{children}</p>;
}

/** 키(.env.local)가 없을 때 위에 붙는 안내. 보이는 목록은 가짜 데이터입니다. */
export function PreviewNotice() {
  return <div className="mb-6"><Notice tone="preview">미리보기 화면입니다. 데이터베이스 연결 전이라 <b>가짜 데이터</b>가 보이고, 저장은 되지 않습니다.</Notice></div>;
}

const badgeColors: Record<DisplayStatus, string> = {
  scheduled: "bg-amber-50 text-amber-800 ring-amber-200",
  recruiting: "bg-teal-50 text-teal-800 ring-teal-200",
  closed: "bg-slate-100 text-slate-600 ring-slate-200",
};

export function StatusBadge({ status, label }: { status: DisplayStatus; label?: string }) {
  return <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${badgeColors[status]}`}>{label ?? displayStatusLabels[status]}</span>;
}

/** 계약·결제·프로젝트에서 같이 쓰는 큰 상태 배지. 작업 중·결제 대기·정산 완료는 색이 다릅니다. */
const phaseColors: Record<string, string> = {
  "작업 중": "bg-teal-700 text-white",
  "결제 대기": "bg-amber-600 text-white",
  "정산 완료": "bg-indigo-700 text-white",
  "에스크로 보관": "bg-teal-600 text-white",
  "완료 승인 대기": "bg-sky-700 text-white",
  "납품 요청": "bg-sky-700 text-white",
  "체결": "bg-teal-800 text-white",
  "서명 중": "bg-amber-700 text-white",
  "금액 합의 중": "bg-amber-500 text-white",
  "완료": "bg-indigo-800 text-white",
  "취소": "bg-rose-700 text-white",
  "환불": "bg-rose-700 text-white",
  "모집 중": "bg-teal-700 text-white",
  "모집 예정": "bg-amber-600 text-white",
  "모집 마감": "bg-slate-600 text-white",
};

export function PhaseBadge({ label, size = "md" }: { label: string; size?: "md" | "lg" }) {
  const color = phaseColors[label] ?? "bg-slate-800 text-white";
  const sizing = size === "lg" ? "px-4 py-1.5 text-base" : "px-3 py-1 text-sm";
  return <span className={`inline-flex items-center rounded-full font-bold ${sizing} ${color}`}>{label}</span>;
}

export function SkillTags({ skills }: { skills: string[] }) {
  if (!skills.length) return null;
  return <ul className="flex flex-wrap gap-1.5">{skills.map((s) => <li key={s} className="rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700">{s}</li>)}</ul>;
}

export function ProjectCard({ project, footer, statusLabel }: { project: Project; footer?: ReactNode; statusLabel?: string }) {
  const now = currentTime();
  const fresh = isNew(project.created_at, now);
  const label = statusLabel ?? displayStatusLabels[project.display_status];
  return (
    <article className="relative rounded-xl border border-slate-200 p-5 transition hover:border-teal-600">
      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
        {fresh && (
          <span className="inline-flex items-center gap-1" title="최근 등록">
            <span className="h-2 w-2 rounded-full bg-rose-500" aria-hidden="true" />
            <span className="sr-only">새 프로젝트</span>
          </span>
        )}
        {project.project_type === "term" && <span className="rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-semibold text-indigo-800">기간제</span>}
        <span>{project.category}</span>
      </div>
      <h2 className="mt-2 text-lg font-semibold leading-snug">
        <ProjectDetailLink id={project.id} title={project.title} />
      </h2>
      <div className="mt-2"><PhaseBadge label={label} size="lg" /></div>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{project.description}</p>
      <div className="mt-3"><SkillTags skills={project.skills} /></div>
      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm">
        {project.project_type === "term" ? (
          <>
            <div className="flex gap-1.5"><dt className="text-slate-500">월 금액</dt><dd className="font-semibold">{money(project.monthly_amount ?? 0)}</dd></div>
            <div className="flex gap-1.5"><dt className="text-slate-500">근무</dt><dd>{[project.work_location, project.term_role, project.term_level].filter(Boolean).join(" · ")}</dd></div>
          </>
        ) : (
          <>
            <div className="flex gap-1.5"><dt className="text-slate-500">예산</dt><dd className="font-semibold">{money(project.budget)}</dd></div>
            {project.client_location && <div className="flex gap-1.5"><dt className="text-slate-500">위치</dt><dd>{project.client_location}</dd></div>}
          </>
        )}
        <div className="flex gap-1.5"><dt className="text-slate-500">모집 마감</dt><dd>{formatDate(project.recruit_end_at)}</dd></div>
        {project.display_status !== "closed" && <div className="text-teal-800">{remainingText(project.recruit_end_at, now)}</div>}
        <div className="flex gap-1.5"><dt className="text-slate-500">지원자</dt><dd>{project.applicant_count}명</dd></div>
      </dl>
      {footer && <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">{footer}</div>}
    </article>
  );
}

export function Pagination({ params, total }: { params: ListParams; total: number }) {
  const last = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (last <= 1) return null;
  const from = Math.max(1, Math.min(params.page - 2, last - 4));
  const pages = Array.from({ length: Math.min(5, last) }, (_, i) => from + i);
  const base = "inline-flex h-10 min-w-10 items-center justify-center rounded-lg px-3 text-sm";
  return (
    <nav aria-label="페이지 이동" className="mt-8 flex flex-wrap items-center justify-center gap-1.5">
      {params.page > 1 && <Link href={listHref(params, { page: params.page - 1 })} className={`${base} border border-slate-300 hover:bg-slate-50`}>이전</Link>}
      {pages.map((n) => (
        <Link key={n} href={listHref(params, { page: n })} aria-current={n === params.page ? "page" : undefined}
          className={`${base} ${n === params.page ? "bg-teal-800 font-semibold text-white" : "border border-slate-300 hover:bg-slate-50"}`}>{n}</Link>
      ))}
      {params.page < last && <Link href={listHref(params, { page: params.page + 1 })} className={`${base} border border-slate-300 hover:bg-slate-50`}>다음</Link>}
    </nav>
  );
}
