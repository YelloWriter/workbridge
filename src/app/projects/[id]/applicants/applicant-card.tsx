"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { money } from "@/components/applications/model";

/**
 * 지원자 카드. 이름과 비교 항목은 항상 보이고, 카드를 누르면
 * 소개서 옆에 프로필 요약이 그 자리에서 펼쳐진다.
 */
export function ApplicantCard({
  name,
  profileHref,
  statusLabel,
  category,
  careerYears,
  proposedAmount,
  proposedDays,
  createdLabel,
  skills,
  coverLetter,
  hourlyRate,
  portfolioUrl,
  children,
}: {
  name: string;
  profileHref: string;
  statusLabel: string;
  category: string | null;
  careerYears: number | null;
  proposedAmount: number;
  proposedDays: number;
  createdLabel: string;
  skills: string[];
  coverLetter: string;
  hourlyRate: number | null;
  portfolioUrl: string | null;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const safePortfolio = portfolioUrl && /^https?:\/\//i.test(portfolioUrl) ? portfolioUrl : null;
  const career = careerYears != null ? `${careerYears}년` : "미입력";
  const field = category?.trim() || "미입력";

  return (
    <article className="rounded-xl border border-slate-200 p-5 sm:p-7">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="w-full rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{name}</h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-800">{statusLabel}</span>
        </div>
        <dl className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Fact label="분야" value={field} />
          <Fact label="경력" value={career} />
          <Fact label="제안 금액" value={money(proposedAmount)} />
          <Fact label="예상 기간" value={`${proposedDays}일`} />
        </dl>
        <p className="mt-3 text-xs text-slate-500">지원 시각 {createdLabel}</p>
        <p className="mt-3 text-sm font-semibold text-teal-800">
          {open ? "프로필 비교 접기" : "카드를 눌러 지원서와 프로필을 나란히 보기"}
        </p>
      </button>
      {skills.length > 0 && (
        <ul className="mt-3 flex flex-wrap gap-2">
          {skills.slice(0, 8).map((skill) => (
            <li key={skill} className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">{skill}</li>
          ))}
        </ul>
      )}
      <div className={`mt-5 grid gap-4 ${open ? "md:grid-cols-2" : ""}`}>
        <section>
          <h3 className="text-sm font-semibold text-slate-800">소개서</h3>
          <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-7 text-slate-800">{coverLetter}</p>
        </section>
        {open && (
          <section className="rounded-xl border border-teal-200 bg-teal-50 p-4">
            <h3 className="text-sm font-semibold text-teal-950">프로필 요약</h3>
            <dl className="mt-3 space-y-2 text-sm">
              <Row label="이름" value={name} />
              <Row label="분야" value={field} />
              <Row label="경력" value={career} />
              <Row label="시간당 금액" value={hourlyRate != null ? money(hourlyRate) : "미입력"} />
            </dl>
            {safePortfolio ? (
              <a href={safePortfolio} target="_blank" rel="noreferrer" className="mt-4 inline-flex text-sm font-semibold text-teal-800 underline">
                포트폴리오 열기
              </a>
            ) : (
              <p className="mt-4 text-sm text-slate-600">포트폴리오 링크가 없습니다.</p>
            )}
            <Link href={profileHref} className="mt-2 block text-sm font-semibold text-teal-800 underline">프로필 전체 보기</Link>
          </section>
        )}
      </div>
      {children}
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-slate-50 px-3 py-2">
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 text-base font-semibold text-slate-900">{value}</dd>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-3">
      <dt className="text-slate-600">{label}</dt>
      <dd className="text-right font-semibold text-slate-900">{value}</dd>
    </div>
  );
}
