"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, Briefcase, Maximize2, Search, Sparkles, Star } from "lucide-react";
import { DetailModal } from "@/components/ui/detail-modal";

export type PartnerProfile = {
  id: string;
  name: string;
  category: string;
  skills: string[];
  careerYears: number | null;
  bio: string;
  reviewCount: number;
  averageRating: number;
  grade: "최우수" | "우수" | "활동" | "기본";
};

const ROLE_FILTERS = [
  { id: "all", label: "전체 빌더" },
  { id: "design", label: "디자인 빌더" },
  { id: "dev", label: "웹·앱 개발 빌더" },
  { id: "ai", label: "AI·데이터" },
  { id: "etc", label: "기획·마케팅" },
] as const;

function matchesRole(category: string, filter: (typeof ROLE_FILTERS)[number]["id"]) {
  if (filter === "all") return true;
  if (filter === "design") return /디자인|UI|UX|브랜딩/i.test(category);
  if (filter === "dev") return /웹|앱|개발|풀스택|백엔드|프론트/i.test(category);
  if (filter === "ai") return /AI|데이터/i.test(category);
  return !/디자인|UI|UX|웹|앱|개발|AI|데이터/i.test(category);
}

export function PartnersBrowser({ partners }: { partners: PartnerProfile[] }) {
  const [roleFilter, setRoleFilter] = useState<(typeof ROLE_FILTERS)[number]["id"]>("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<PartnerProfile | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return partners.filter((p) => {
      if (!matchesRole(p.category, roleFilter)) return false;
      if (!q) return true;
      const hay = `${p.name} ${p.category} ${p.bio} ${p.skills.join(" ")}`.toLowerCase();
      return hay.includes(q);
    });
  }, [partners, roleFilter, query]);

  return (
    <div className="space-y-6">
      {/* Filter & Search Bar */}
      <div className="wb-card p-5 space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-wb-muted" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="빌더 이름, 기술 스택(React, Figma 등), 전문 분야로 검색"
              className="w-full rounded-full border border-wb-line bg-wb-ivory py-2.5 pl-10 pr-4 text-sm text-wb-ink focus:border-wb-coral focus:outline-2 focus:outline-wb-coral/25"
            />
          </div>
          <Link
            href="/studio"
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-wb-coral px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-wb-coral-hover"
          >
            <Sparkles size={14} aria-hidden="true" />
            AI 기획서로 2-빌더 릴레이 시작
          </Link>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {ROLE_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setRoleFilter(f.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  roleFilter === f.id
                    ? "bg-wb-forest text-white"
                    : "border border-wb-line bg-white text-wb-muted hover:bg-wb-cream hover:text-wb-ink"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-wb-muted">
            검색 결과 <strong className="text-wb-ink">{filtered.length}명</strong>
          </p>
        </div>
      </div>

      {/* 3-Column Builder Card Grid */}
      {filtered.length === 0 ? (
        <div className="wb-surface p-8 text-center">
          <p className="text-base font-bold text-wb-ink">조건에 맞는 빌더가 아직 없어요.</p>
          <p className="mt-1.5 text-sm text-wb-muted">
            검색어를 비우거나, 먼저 AI 런칭 스튜디오에서 프로젝트를 등록해 빌더의 지원을 받아보세요.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <button
              type="button"
              onClick={() => { setRoleFilter("all"); setQuery(""); }}
              className="rounded-full border border-wb-line bg-white px-4 py-2 text-xs font-semibold text-wb-ink hover:bg-wb-cream"
            >
              필터 초기화
            </button>
            <Link
              href="/studio"
              className="rounded-full bg-wb-coral px-5 py-2 text-xs font-semibold text-white hover:bg-wb-coral-hover"
            >
              AI 런칭 스튜디오 시작하기
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((person) => (
            <article key={person.id} className="wb-card-interactive flex flex-col justify-between p-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-wb-cream text-sm font-bold text-wb-coral border border-wb-line">
                      {(person.name || "빌").slice(0, 1)}
                    </span>
                    <div>
                      <h2 className="text-base font-bold text-wb-ink">{person.name || "이름 없음"}</h2>
                      <p className="text-xs text-wb-muted">{person.category || "분야 미정"}</p>
                    </div>
                  </div>
                  <span className="rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-[11px] font-bold text-wb-coral">
                    {person.grade}
                  </span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-wb-muted">
                  <span className="inline-flex items-center gap-1">
                    <Star size={12} className="text-amber-500 fill-amber-500" aria-hidden="true" />
                    <strong className="text-wb-ink">
                      {person.reviewCount > 0 ? person.averageRating.toFixed(1) : "-"}
                    </strong>
                    ({person.reviewCount})
                  </span>
                  {person.careerYears !== null && (
                    <span className="inline-flex items-center gap-1">
                      <Briefcase size={12} aria-hidden="true" /> 경력 {person.careerYears}년
                    </span>
                  )}
                </div>

                <p className="mt-3 line-clamp-2 text-xs leading-5 text-wb-muted">
                  {person.bio || "스타트업 제품 설계와 빠른 출시를 돕는 전문 빌더입니다."}
                </p>

                {person.skills.length > 0 && (
                  <ul className="mt-3.5 flex flex-wrap gap-1.5">
                    {person.skills.slice(0, 4).map((skill) => (
                      <li key={skill} className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[11px] font-medium text-wb-ink">
                        {skill}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-wb-line pt-3.5">
                <Link
                  href={`/users/${person.id}`}
                  className="text-xs font-semibold text-wb-muted hover:text-wb-ink"
                >
                  전체 프로필 →
                </Link>
                <button
                  type="button"
                  onClick={() => setSelected(person)}
                  className="inline-flex items-center gap-1 rounded-full bg-wb-cream px-3 py-1.5 text-xs font-semibold text-wb-ink transition hover:bg-wb-coral hover:text-white"
                >
                  상세 보기 <Maximize2 size={11} aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Builder Detail Modal */}
      <DetailModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || "빌더 프로필"}
        subtitle={selected ? `${selected.category || "분야 미정"} · ${selected.careerYears !== null ? `경력 ${selected.careerYears}년 · ` : ""}리뷰 ${selected.reviewCount}개` : undefined}
        badge={
          selected && (
            <span className="rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-[11px] font-bold text-wb-coral">
              {selected.grade} 빌더
            </span>
          )
        }
        footer={
          selected ? (
            <>
              <Link
                href={`/users/${selected.id}`}
                className="inline-flex items-center gap-1 rounded-full border border-wb-line bg-white px-4 py-2 text-xs font-semibold text-wb-ink hover:bg-wb-cream"
              >
                프로필 · 지원 요청 페이지 열기
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center gap-1.5 rounded-full bg-wb-coral px-5 py-2 text-xs font-semibold text-white hover:bg-wb-coral-hover"
              >
                이 빌더와 함께할 프로젝트 기획하기 <ArrowRight size={13} aria-hidden="true" />
              </Link>
            </>
          ) : undefined
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="wb-card p-4">
              <p className="text-xs font-bold text-wb-muted">빌더 소개</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-wb-ink">
                {selected.bio || "아직 상세 소개가 등록되지 않았습니다."}
              </p>
            </div>
            {selected.skills.length > 0 && (
              <div className="wb-surface p-4">
                <p className="text-xs font-bold text-wb-ink">보유 기술 스택</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selected.skills.map((s) => (
                    <span key={s} className="rounded-full border border-wb-line bg-white px-3 py-1 text-xs font-medium text-wb-ink">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </DetailModal>
    </div>
  );
}
