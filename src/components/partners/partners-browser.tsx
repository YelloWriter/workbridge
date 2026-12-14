"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  Briefcase,
  Code2,
  Compass,
  Cpu,
  FolderKanban,
  Maximize2,
  Palette,
  Search,
  Sparkles,
  Star,
  UsersRound,
  X,
} from "lucide-react";
import { DetailModal } from "@/components/ui/detail-modal";

export type PartnerPortfolioItem = {
  id: string;
  title: string;
  detail: string;
  year: number | null;
};

export type PartnerProfile = {
  id: string;
  name: string;
  category: string;
  skills: string[];
  careerYears: number | null;
  bio: string;
  portfolioUrl: string | null;
  portfolios: PartnerPortfolioItem[];
  reviewCount: number;
  averageRating: number;
  grade: "최우수" | "우수" | "활동" | "기본";
};

const ROLE_FILTERS = [
  { id: "all", label: "전체 빌더", sub: "모든 분야", icon: UsersRound, tint: "bg-[#fff4f1] text-wb-coral" },
  { id: "design", label: "디자인", sub: "UI/UX · 브랜딩", icon: Palette, tint: "bg-[#fef2f2] text-[#d9534f]" },
  { id: "dev", label: "웹·앱 개발", sub: "Next · Flutter", icon: Code2, tint: "bg-[#eef7f1] text-[#2f7d4e]" },
  { id: "ai", label: "AI·데이터", sub: "LLM · 자동화", icon: Cpu, tint: "bg-[#fef8eb] text-[#b87918]" },
  { id: "etc", label: "기획·마케팅", sub: "PRD · 그로스", icon: Compass, tint: "bg-[#eef2ff] text-[#4355c4]" },
] as const;

const HOT_STACKS = ["Next.js", "Figma", "Flutter", "OpenAI", "Supabase", "React Native"] as const;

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

  const roleCounts = useMemo(() => {
    return Object.fromEntries(
      ROLE_FILTERS.map((f) => [f.id, partners.filter((p) => matchesRole(p.category, f.id)).length])
    ) as Record<(typeof ROLE_FILTERS)[number]["id"], number>;
  }, [partners]);

  return (
    <div className="space-y-7">
      {/* Young & Fresh Category Icon Dock + Command Search Bar */}
      <section className="space-y-4" aria-label="빌더 탐색 필터">
        {/* 5 Tactile Category Icon Tiles (Airbnb × Toss style) */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {ROLE_FILTERS.map((f) => {
            const Icon = f.icon;
            const active = roleFilter === f.id;
            const count = roleCounts[f.id] ?? 0;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setRoleFilter(f.id)}
                className={`wb-btn-pop group flex flex-col justify-between rounded-[22px] border p-4 text-left transition-all ${
                  active
                    ? "border-wb-forest bg-wb-forest text-white shadow-[0_14px_30px_rgba(39,45,40,0.18)]"
                    : "border-wb-line bg-white text-wb-ink hover:border-wb-coral/50 hover:shadow-[0_10px_24px_rgba(226,99,82,0.08)]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${
                      active ? "bg-wb-coral text-white" : f.tint
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums ${
                      active ? "bg-white/15 text-white" : "bg-wb-cream text-wb-muted"
                    }`}
                  >
                    {count}명
                  </span>
                </div>
                <div className="mt-3.5">
                  <p className={`text-sm font-extrabold tracking-tight ${active ? "text-white" : "text-wb-ink"}`}>
                    {f.label}
                  </p>
                  <p className={`mt-0.5 text-[11px] ${active ? "text-white/70" : "text-wb-muted"}`}>
                    {f.sub}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Elevated Command Search Bar + Quick Stack Chips */}
        <div className="rounded-[24px] border border-wb-line bg-white p-4 shadow-[0_6px_24px_rgba(44,50,44,0.04)] sm:p-5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center">
            <div className="relative flex-1">
              <Search
                size={17}
                className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-wb-coral"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="찾고 있는 기술 스택이나 빌더를 검색해 보세요 (예: Next.js, Figma, Flutter)"
                className="w-full rounded-2xl border border-wb-line bg-wb-ivory py-3 pl-11 pr-10 text-sm font-medium text-wb-ink placeholder:text-wb-muted/80 transition focus:border-wb-coral focus:bg-white focus:outline-2 focus:outline-wb-coral/20"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="검색어 지우기"
                  className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-wb-cream text-wb-muted hover:text-wb-ink"
                >
                  <X size={13} />
                </button>
              )}
            </div>

            <Link
              href="/studio"
              className="wb-btn-primary shrink-0 px-5 py-3 text-xs"
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>AI 기획서로 릴레이 매칭</span>
            </Link>
          </div>

          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3 border-t border-wb-line/80 pt-3.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-bold text-wb-muted">인기 스택</span>
              {HOT_STACKS.map((stack) => {
                const active = query.trim().toLowerCase() === stack.toLowerCase();
                return (
                  <button
                    key={stack}
                    type="button"
                    onClick={() => setQuery(active ? "" : stack)}
                    className={`wb-chip-lift rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      active
                        ? "bg-wb-coral text-white shadow-xs"
                        : "border border-wb-line bg-wb-ivory text-wb-ink hover:border-wb-coral/50 hover:bg-[#fff4f1] hover:text-wb-coral"
                    }`}
                  >
                    #{stack}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center gap-2 rounded-full bg-wb-cream px-3 py-1 text-xs font-semibold text-wb-ink">
              <span className="relative inline-flex h-2 w-2 items-center justify-center" aria-hidden="true">
                <span className="wb-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-500/60" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-600" />
              </span>
              <span>
                매칭 가능 빌더 <strong className="font-extrabold text-wb-coral">{filtered.length}명</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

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

              <div className="mt-5 flex items-center justify-between gap-2 border-t border-wb-line pt-4">
                <Link
                  href={`/users/${person.id}`}
                  className="wb-btn-secondary px-3.5 py-2 text-xs"
                >
                  전체 프로필
                </Link>
                <button
                  type="button"
                  onClick={() => setSelected(person)}
                  className="wb-btn-dark px-4 py-2 text-xs"
                >
                  <Maximize2 size={12} aria-hidden="true" />
                  <span>상세 · 포트폴리오</span>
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
            <div className="flex w-full flex-wrap items-center justify-end gap-2.5">
              <Link
                href={`/users/${selected.id}`}
                className="wb-btn-secondary px-5 py-2.5 text-xs"
              >
                프로필 · 지원 요청 열기
              </Link>
              <Link
                href="/studio"
                className="wb-btn-primary px-6 py-2.5 text-xs"
              >
                <Sparkles size={14} aria-hidden="true" />
                <span>이 빌더와 함께할 프로젝트 기획하기</span>
              </Link>
            </div>
          ) : undefined
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="wb-card p-5">
              <p className="text-xs font-bold text-wb-muted">빌더 소개</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-wb-ink">
                {selected.bio || "아직 상세 소개가 등록되지 않았습니다."}
              </p>
            </div>

            {/* Featured Portfolio Showcase Window */}
            <div className="rounded-2xl border border-wb-line bg-wb-ivory p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#fff4f1] text-wb-coral">
                    <FolderKanban size={15} aria-hidden="true" />
                  </span>
                  <p className="text-sm font-extrabold text-wb-ink">대표 포트폴리오</p>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-bold text-wb-coral border border-wb-line">
                    {selected.portfolios.length}건
                  </span>
                </div>
                <Link
                  href="/me/profile"
                  className="text-[11px] font-bold text-wb-muted underline-offset-2 hover:text-wb-coral hover:underline"
                >
                  내 포트폴리오 등록·관리
                </Link>
              </div>

              {selected.portfolios.length > 0 ? (
                <div className="mt-3.5 grid gap-3 sm:grid-cols-2">
                  {selected.portfolios.map((pf) => (
                    <div
                      key={pf.id}
                      className="flex flex-col justify-between rounded-2xl border border-wb-line bg-white p-4 shadow-2xs transition hover:border-wb-coral/50"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex rounded-full bg-wb-cream px-2.5 py-0.5 text-[10px] font-bold text-wb-coral">
                            대표 프로젝트
                          </span>
                          {pf.year && (
                            <span className="text-[11px] font-bold tabular-nums text-wb-muted">
                              {pf.year}년
                            </span>
                          )}
                        </div>
                        <h4 className="mt-2.5 text-sm font-extrabold leading-snug text-wb-ink">
                          {pf.title}
                        </h4>
                        {pf.detail && (
                          <p className="mt-1.5 text-xs leading-5 text-wb-muted">{pf.detail}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-wb-line bg-white p-4 text-center text-xs text-wb-muted">
                  아직 등록된 대표 포트폴리오가 없어요. 프로필 관리에서 대표 작품을 추가할 수 있어요.
                </div>
              )}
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
