import Link from "next/link";
import type { ReactNode } from "react";
import { ProjectDetailLink } from "./project-detail-link";
import {
  currentTime, displayStatusLabels, formatDate, isNew, listHref, money, remainingText, PAGE_SIZE,
  type DisplayStatus, type ListParams, type Project,
} from "./model";

export const inputClass =
  "mt-2 w-full rounded-xl border border-wb-line bg-white px-4 py-3 text-sm text-wb-ink placeholder:text-wb-muted/70 transition focus:border-wb-coral focus:outline-2 focus:outline-wb-coral/25";
export const buttonClass =
  "inline-flex items-center justify-center rounded-full bg-wb-coral px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-wb-coral-hover disabled:cursor-wait disabled:opacity-50";
export const subButtonClass =
  "inline-flex items-center justify-center rounded-full border border-wb-line bg-white px-4 py-2.5 text-sm font-semibold text-wb-ink transition hover:bg-wb-cream disabled:cursor-wait disabled:opacity-50";
export const dangerButtonClass =
  "inline-flex items-center justify-center rounded-full border border-rose-200 bg-rose-50/70 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-wait disabled:opacity-50";

export function PageShell({
  title,
  description,
  actions,
  children,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <header className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-wb-line pb-6">
        <div>
          <p className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-wb-cream px-3 py-1 text-xs font-semibold text-wb-coral">
            WorkBridge
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-wb-ink sm:text-3xl">{title}</h1>
          {description && <p className="mt-2.5 max-w-2xl text-sm leading-6 text-wb-muted">{description}</p>}
        </div>
        {actions}
      </header>
      {children}
    </main>
  );
}

export function Notice({ children, tone = "plain" }: { children: ReactNode; tone?: "plain" | "preview" }) {
  const color =
    tone === "preview"
      ? "border-amber-200 bg-amber-50/80 text-amber-950"
      : "border-wb-line bg-wb-cream text-wb-ink";
  return (
    <p role="status" className={`rounded-2xl border p-5 text-sm leading-7 ${color}`}>
      {children}
    </p>
  );
}

export function PreviewNotice() {
  return (
    <div className="mb-6">
      <Notice tone="preview">
        미리보기 화면입니다. 데이터베이스 연결 전이라 <b>가짜 데이터</b>가 보이고, 저장은 되지 않습니다.
      </Notice>
    </div>
  );
}

const badgeColors: Record<DisplayStatus, string> = {
  scheduled: "bg-amber-50 text-amber-900 ring-amber-200",
  recruiting: "bg-[#fff4f1] text-wb-coral ring-[#f8cbc0]",
  closed: "bg-wb-cream text-wb-muted ring-wb-line",
};

export function StatusBadge({ status, label }: { status: DisplayStatus; label?: string }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset ${badgeColors[status]}`}>
      {label ?? displayStatusLabels[status]}
    </span>
  );
}

const phaseColors: Record<string, string> = {
  "작업 중": "bg-wb-coral text-white",
  "결제 대기": "bg-amber-600 text-white",
  "정산 완료": "bg-wb-forest text-white",
  "에스크로 보관": "bg-[#e7715b] text-white",
  "완료 승인 대기": "bg-sky-700 text-white",
  "납품 요청": "bg-sky-700 text-white",
  "체결": "bg-wb-forest text-white",
  "서명 중": "bg-amber-700 text-white",
  "금액 합의 중": "bg-amber-500 text-white",
  "완료": "bg-wb-forest text-white",
  "취소": "bg-rose-700 text-white",
  "환불": "bg-rose-700 text-white",
  "모집 중": "bg-wb-coral text-white",
  "모집 예정": "bg-amber-600 text-white",
  "모집 마감": "bg-wb-muted text-white",
};

export function PhaseBadge({ label, size = "md" }: { label: string; size?: "md" | "lg" }) {
  const color = phaseColors[label] ?? "bg-wb-forest text-white";
  const sizing = size === "lg" ? "px-3.5 py-1 text-xs" : "px-2.5 py-0.5 text-[11px]";
  return <span className={`inline-flex items-center rounded-full font-semibold tracking-tight ${sizing} ${color}`}>{label}</span>;
}

export function SkillTags({ skills }: { skills: string[] }) {
  if (!skills.length) return null;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {skills.slice(0, 6).map((s) => (
        <li key={s} className="rounded-full border border-wb-line bg-wb-cream px-2.5 py-0.5 text-[11px] font-medium text-wb-ink">
          {s}
        </li>
      ))}
    </ul>
  );
}

export function ProjectCard({ project, footer, statusLabel }: { project: Project; footer?: ReactNode; statusLabel?: string }) {
  const now = currentTime();
  const fresh = isNew(project.created_at, now);
  const label = statusLabel ?? displayStatusLabels[project.display_status];
  return (
    <article className="wb-card-interactive relative flex flex-col justify-between p-6">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2 text-xs text-wb-muted">
            {fresh && (
              <span className="inline-flex items-center gap-1" title="최근 등록">
                <span className="h-2 w-2 rounded-full bg-wb-coral" aria-hidden="true" />
                <span className="sr-only">새 프로젝트</span>
              </span>
            )}
            {project.project_type === "term" && (
              <span className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[11px] font-semibold text-wb-ink">기간제</span>
            )}
            <span className="font-medium">{project.category}</span>
          </div>
          <PhaseBadge label={label} size="md" />
        </div>

        <h2 className="mt-3 text-lg font-bold leading-snug tracking-tight text-wb-ink">
          <ProjectDetailLink id={project.id} title={project.title} />
        </h2>

        <p className="mt-2 line-clamp-2 text-sm leading-6 text-wb-muted">{project.description}</p>
        <div className="mt-3.5"><SkillTags skills={project.skills} /></div>
      </div>

      <div className="mt-5 border-t border-wb-line pt-4">
        <dl className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm">
          {project.project_type === "term" ? (
            <>
              <div className="flex gap-1.5">
                <dt className="text-wb-muted">월 금액</dt>
                <dd className="font-bold text-wb-ink">{money(project.monthly_amount ?? 0)}</dd>
              </div>
              <div className="flex gap-1.5">
                <dt className="text-wb-muted">근무</dt>
                <dd className="text-wb-ink">{[project.work_location, project.term_role, project.term_level].filter(Boolean).join(" · ")}</dd>
              </div>
            </>
          ) : (
            <>
              <div className="flex gap-1.5">
                <dt className="text-wb-muted">예산</dt>
                <dd className="font-bold text-wb-ink">{money(project.budget)}</dd>
              </div>
              {project.client_location && (
                <div className="flex gap-1.5">
                  <dt className="text-wb-muted">위치</dt>
                  <dd className="text-wb-ink">{project.client_location}</dd>
                </div>
              )}
            </>
          )}
          <div className="flex gap-1.5">
            <dt className="text-wb-muted">마감</dt>
            <dd className="text-wb-ink">{formatDate(project.recruit_end_at)}</dd>
          </div>
          {project.display_status !== "closed" && (
            <div className="font-semibold text-wb-coral">{remainingText(project.recruit_end_at, now)}</div>
          )}
          <div className="flex gap-1.5">
            <dt className="text-wb-muted">지원</dt>
            <dd className="font-semibold text-wb-ink">{project.applicant_count}명</dd>
          </div>
        </dl>
        {footer && (
          <div className="relative z-10 mt-4 flex flex-wrap items-center gap-2 border-t border-wb-line/70 pt-3.5">
            {footer}
          </div>
        )}
      </div>
    </article>
  );
}

export function Pagination({ params, total }: { params: ListParams; total: number }) {
  const last = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (last <= 1) return null;
  const from = Math.max(1, Math.min(params.page - 2, last - 4));
  const pages = Array.from({ length: Math.min(5, last) }, (_, i) => from + i);
  const base = "inline-flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-sm transition";
  return (
    <nav aria-label="페이지 이동" className="mt-10 flex flex-wrap items-center justify-center gap-1.5">
      {params.page > 1 && (
        <Link href={listHref(params, { page: params.page - 1 })} className={`${base} border border-wb-line bg-white hover:bg-wb-cream`}>
          이전
        </Link>
      )}
      {pages.map((n) => (
        <Link
          key={n}
          href={listHref(params, { page: n })}
          aria-current={n === params.page ? "page" : undefined}
          className={`${base} ${
            n === params.page ? "bg-wb-coral font-semibold text-white" : "border border-wb-line bg-white text-wb-ink hover:bg-wb-cream"
          }`}
        >
          {n}
        </Link>
      ))}
      {params.page < last && (
        <Link href={listHref(params, { page: params.page + 1 })} className={`${base} border border-wb-line bg-white hover:bg-wb-cream`}>
          다음
        </Link>
      )}
    </nav>
  );
}
