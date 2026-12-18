"use client";

import Link from "next/link";
import { useMemo, useState, type CSSProperties } from "react";
import {
  ArrowUpRight,
  Briefcase,
  ChevronDown,
  FolderKanban,
  Maximize2,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { DetailModal } from "@/components/ui/detail-modal";
import { PartnerServiceCover } from "./partner-service-cover";
import { LinkifiedText, safeHttpUrl } from "@/components/ui/linkified-text";
import {
  EXPERIENCE_FILTERS,
  ROLE_FILTERS,
  filterPartners,
  matchesRole,
  type ExperienceFilter,
  type PartnerSort,
  type RoleFilter,
} from "./partner-filters";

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
  isDemoProfile: boolean;
  hourlyRate: number | null;
};
const HOT_STACKS = ["Next.js", "Figma", "Flutter", "OpenAI", "Supabase"];
const won = (value: number) => new Intl.NumberFormat("ko-KR").format(value);
export function PartnersBrowser({ partners }: { partners: PartnerProfile[] }) {
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("all");
  const [query, setQuery] = useState("");
  const [draftQuery, setDraftQuery] = useState("");
  const [experience, setExperience] = useState<ExperienceFilter[]>([]);
  const [minRate, setMinRate] = useState<number | null>(null);
  const [maxRate, setMaxRate] = useState<number | null>(null);
  const [sort, setSort] = useState<PartnerSort>("recommended");
  const [mobileFilters, setMobileFilters] = useState(false);
  const [selected, setSelected] = useState<PartnerProfile | null>(null);
  const rateCeiling = Math.max(
    200000,
    ...partners.map((p) => Math.ceil((p.hourlyRate ?? 0) / 10000) * 10000),
  );
  const filtered = useMemo(
    () =>
      filterPartners(partners, {
        query,
        role: roleFilter,
        experience,
        minRate,
        maxRate,
        sort,
      }),
    [partners, query, roleFilter, experience, minRate, maxRate, sort],
  );
  const roleCounts = useMemo(
    () =>
      Object.fromEntries(
        ROLE_FILTERS.map((f) => [
          f.id,
          partners.filter((p) => matchesRole(p.category, f.id)).length,
        ]),
      ),
    [partners],
  );
  const histogram = useMemo(() => {
    const bins = Array<number>(16).fill(0);
    partners.forEach((p) => {
      if (p.hourlyRate && p.hourlyRate > 0)
        bins[Math.min(15, Math.floor((p.hourlyRate / rateCeiling) * 16))]++;
    });
    return bins;
  }, [partners, rateCeiling]);
  const activeCount =
    Number(Boolean(query)) +
    Number(roleFilter !== "all") +
    experience.length +
    Number(minRate !== null || maxRate !== null);
  function reset() {
    setRoleFilter("all");
    setQuery("");
    setDraftQuery("");
    setExperience([]);
    setMinRate(null);
    setMaxRate(null);
  }
  function toggleExperience(id: ExperienceFilter) {
    setExperience((current) =>
      current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id],
    );
  }
  function search(value: string) {
    setQuery(value);
    setDraftQuery(value);
  }
  const costLabel = `${minRate === null ? "0" : won(minRate)}–${maxRate === null ? "제한 없음" : `${won(maxRate)}원`}`;
  return (
    <div className="partners-browser">
      <section className="partners-search-panel" aria-label="프리랜서 검색">
        <form
          className="partners-search-form"
          onSubmit={(event) => {
            event.preventDefault();
            setQuery(draftQuery);
          }}
          role="search"
        >
          <div className="partners-search-input">
            <Search size={21} aria-hidden="true" />
            <input
              type="search"
              aria-label="이름, 전문 분야 또는 기술 검색"
              placeholder="어떤 전문가를 찾으세요? 이름, 분야, 기술로 검색"
              value={draftQuery}
              onChange={(event) => setDraftQuery(event.target.value)}
            />
            {draftQuery && (
              <button
                type="button"
                onClick={() => search("")}
                aria-label="검색어 지우기"
              >
                <X size={17} />
              </button>
            )}
          </div>
          <label className="partners-category-select">
            <span className="sr-only">전문 분야</span>
            <select
              value={roleFilter}
              onChange={(event) =>
                setRoleFilter(event.target.value as RoleFilter)
              }
            >
              {ROLE_FILTERS.map((role) => (
                <option key={role.id} value={role.id}>
                  {role.label}
                </option>
              ))}
            </select>
            <ChevronDown size={16} aria-hidden="true" />
          </label>
          <button type="submit" className="partners-search-button">
            프리랜서 검색 <ArrowUpRight size={18} aria-hidden="true" />
          </button>
          <Link href="/studio" className="partners-ai-link">
            <Sparkles size={17} aria-hidden="true" /> AI로 매칭하기
          </Link>
        </form>
        <div className="partners-quick-search">
          <span>많이 찾는 기술</span>
          {HOT_STACKS.map((stack) => (
            <button
              type="button"
              key={stack}
              aria-pressed={query.toLowerCase() === stack.toLowerCase()}
              onClick={() => search(query === stack ? "" : stack)}
            >
              {stack}
            </button>
          ))}
        </div>
      </section>
      <div className="partners-layout">
        <div className="partners-mobile-filter-bar">
          <button
            type="button"
            aria-expanded={mobileFilters}
            aria-controls="partners-filters"
            onClick={() => setMobileFilters(!mobileFilters)}
          >
            <SlidersHorizontal size={17} aria-hidden="true" /> 검색 필터{" "}
            {activeCount > 0 && <span>{activeCount}</span>}
            <ChevronDown size={16} aria-hidden="true" />
          </button>
          <span>{filtered.length}명의 프리랜서</span>
        </div>
        <aside
          id="partners-filters"
          className={`partners-filters ${mobileFilters ? "is-open" : ""}`}
          aria-label="프리랜서 검색 필터"
        >
          <div className="partners-filter-heading">
            <h2>
              <SlidersHorizontal size={18} aria-hidden="true" /> 필터
            </h2>
            <button type="button" onClick={reset}>
              <RotateCcw size={13} aria-hidden="true" /> 초기화
            </button>
          </div>
          {activeCount > 0 && (
            <div className="partners-selected-filters">
              {query && (
                <button
                  type="button"
                  onClick={() => search("")}
                  aria-label={`검색어 ${query} 해제`}
                >
                  {query}
                  <X size={12} />
                </button>
              )}
              {roleFilter !== "all" && (
                <button
                  type="button"
                  onClick={() => setRoleFilter("all")}
                  aria-label="전문 분야 필터 해제"
                >
                  {ROLE_FILTERS.find((r) => r.id === roleFilter)?.label}
                  <X size={12} />
                </button>
              )}
              {experience.map((id) => (
                <button
                  type="button"
                  key={id}
                  onClick={() => toggleExperience(id)}
                  aria-label={`경력 ${EXPERIENCE_FILTERS.find((r) => r.id === id)?.label} 해제`}
                >
                  {EXPERIENCE_FILTERS.find((r) => r.id === id)?.label}
                  <X size={12} />
                </button>
              ))}
              {(minRate !== null || maxRate !== null) && (
                <button
                  type="button"
                  onClick={() => {
                    setMinRate(null);
                    setMaxRate(null);
                  }}
                  aria-label="작업 비용 필터 해제"
                >
                  {costLabel}
                  <X size={12} />
                </button>
              )}
            </div>
          )}
          <fieldset className="partners-filter-group">
            <legend>
              작업 비용 범위 <span>시간당 · 원</span>
            </legend>
            <div className="partners-rate-chart" aria-hidden="true">
              {histogram.map((count, index) => (
                <i
                  key={index}
                  style={{
                    height: `${Math.max(4, (count / Math.max(1, ...histogram)) * 100)}%`,
                  }}
                  className={
                    (index / 16) * rateCeiling >= (minRate ?? 0) &&
                    (index / 16) * rateCeiling <= (maxRate ?? rateCeiling)
                      ? "in-range"
                      : ""
                  }
                />
              ))}
            </div>
            <div
              className="partners-range-inputs"
              style={
                {
                  "--rate-min": `${((minRate ?? 0) / rateCeiling) * 100}%`,
                  "--rate-max": `${(Math.min(maxRate ?? rateCeiling, rateCeiling) / rateCeiling) * 100}%`,
                } as CSSProperties
              }
            >
              <label>
                <span>최소 금액 슬라이더</span>
                <input
                  type="range"
                  min={0}
                  max={rateCeiling}
                  step={1000}
                  value={minRate ?? 0}
                  onChange={(event) =>
                    setMinRate(
                      Math.min(
                        Number(event.target.value),
                        maxRate ?? rateCeiling,
                      ),
                    )
                  }
                  aria-label="최소 시간당 작업 비용"
                  aria-valuetext={`${won(minRate ?? 0)}원`}
                />
              </label>
              <label>
                <span>최대 금액 슬라이더</span>
                <input
                  type="range"
                  min={0}
                  max={rateCeiling}
                  step={1000}
                  value={maxRate ?? rateCeiling}
                  onChange={(event) =>
                    setMaxRate(
                      Math.max(Number(event.target.value), minRate ?? 0),
                    )
                  }
                  aria-label="최대 시간당 작업 비용"
                  aria-valuetext={`${won(maxRate ?? rateCeiling)}원`}
                />
              </label>
            </div>
            <div className="partners-price-inputs">
              <label>
                <span>최소 금액</span>
                <div>
                  <input
                    type="number"
                    aria-label="최소 작업 비용 직접 입력"
                    min={0}
                    step={1000}
                    placeholder="0"
                    value={minRate ?? ""}
                    onChange={(event) =>
                      setMinRate(
                        event.target.value === ""
                          ? null
                          : Math.min(
                              Math.max(0, Number(event.target.value)),
                              maxRate ?? rateCeiling,
                            ),
                      )
                    }
                  />
                  <span>원</span>
                </div>
              </label>
              <span aria-hidden="true">–</span>
              <label>
                <span>최대 금액</span>
                <div>
                  <input
                    type="number"
                    aria-label="최대 작업 비용 직접 입력"
                    min={minRate ?? 0}
                    step={1000}
                    placeholder="제한 없음"
                    value={maxRate ?? ""}
                    onChange={(event) =>
                      setMaxRate(
                        event.target.value === ""
                          ? null
                          : Math.max(minRate ?? 0, Number(event.target.value)),
                      )
                    }
                  />
                  <span>원</span>
                </div>
              </label>
            </div>
            <p className="partners-filter-note">
              비용 범위를 지정하면 금액 협의·미등록 프로필은 제외돼요.
            </p>
          </fieldset>
          <fieldset className="partners-filter-group">
            <legend>전문 분야</legend>
            {ROLE_FILTERS.map((role) => (
              <label className="partners-check-row" key={role.id}>
                <input
                  type="radio"
                  name="partner-role"
                  value={role.id}
                  checked={roleFilter === role.id}
                  onChange={() => setRoleFilter(role.id)}
                />
                <span>{role.label}</span>
                <small>{roleCounts[role.id]}</small>
              </label>
            ))}
          </fieldset>
          <fieldset className="partners-filter-group">
            <legend>경력</legend>
            {EXPERIENCE_FILTERS.map((range) => (
              <label className="partners-check-row" key={range.id}>
                <input
                  type="checkbox"
                  checked={experience.includes(range.id)}
                  onChange={() => toggleExperience(range.id)}
                />
                <span>{range.label}</span>
                <small>
                  {
                    partners.filter(
                      (p) =>
                        p.careerYears !== null &&
                        p.careerYears >= range.min &&
                        p.careerYears <= range.max,
                    ).length
                  }
                </small>
              </label>
            ))}
          </fieldset>
          <div className="partners-filter-help">
            <Sparkles size={19} aria-hidden="true" />
            <p>
              어떤 전문가가 필요할지
              <br />
              <strong>아직 고민 중이라면?</strong>
            </p>
            <Link href="/studio">
              AI와 프로젝트 정리하기{" "}
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </aside>
        <section className="partners-results" aria-label="프리랜서 검색 결과">
          <div className="partners-results-heading">
            <div>
              <p className="partners-eyebrow">
                BUILD SOMETHING GREAT, TOGETHER
              </p>
              <h2>
                함께할 프리랜서{" "}
                <span aria-live="polite" aria-atomic="true">
                  {filtered.length}
                  <small>명</small>
                </span>
              </h2>
            </div>
            <label className="partners-sort">
              <span className="sr-only">정렬 기준</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value as PartnerSort)}
              >
                <option value="recommended">추천순</option>
                <option value="name">이름순</option>
                <option value="experience">경력 많은순</option>
                <option value="rate">비용 낮은순</option>
              </select>
              <ChevronDown size={14} aria-hidden="true" />
            </label>
          </div>
          <div className="partners-category-tabs" aria-label="분야 바로 선택">
            {ROLE_FILTERS.map((role) => (
              <button
                type="button"
                key={role.id}
                aria-pressed={role.id === roleFilter}
                onClick={() => setRoleFilter(role.id)}
              >
                {role.id === "all" ? "전체" : role.label}
                <span>{roleCounts[role.id]}</span>
              </button>
            ))}
          </div>
          {filtered.length === 0 ? (
            <div className="partners-empty">
              <Search size={30} strokeWidth={1.5} aria-hidden="true" />
              <h3>조건에 맞는 프리랜서가 아직 없어요.</h3>
              <p>검색어나 작업 비용 범위를 조금 넓혀보세요.</p>
              <button type="button" onClick={reset}>
                모든 필터 초기화 <RotateCcw size={14} aria-hidden="true" />
              </button>
            </div>
          ) : (
            <div className="partners-card-grid">
              {filtered.map((person, index) => (
                <article key={person.id} className="partner-card">
                  <Link
                    href={`/users/${person.id}`}
                    className="partner-photo-link"
                    aria-label={`${person.name} 전체 프로필 보기`}
                  >
                    <PartnerServiceCover person={person} priority={index < 3} />
                    <span className="partner-photo-category">
                      {person.category}
                    </span>
                    <span className="partner-demo-label">
                      {person.isDemoProfile ? "목업 예시 · 예시 프로필" : "목업 예시"}
                    </span>
                    <span className="partner-photo-arrow">
                      <ArrowUpRight size={20} aria-hidden="true" />
                    </span>
                  </Link>
                  <div className="partner-card-body">
                    <div className="partner-name-row">
                      <h3>
                        <Link href={`/users/${person.id}`}>{person.name}</Link>
                      </h3>
                      {person.grade !== "기본" && (
                        <span className="partner-grade">
                          {person.grade} 빌더
                        </span>
                      )}
                    </div>
                    <p className="partner-specialty">
                      {person.skills.slice(0, 2).join(" · ") || person.category}{" "}
                      {person.category.includes("디자인")
                        ? "디자이너"
                        : /개발|앱|웹/.test(person.category)
                          ? "개발자"
                          : "전문가"}
                    </p>
                    <p className="partner-card-bio">
                      {person.bio ||
                        "스타트업 제품 설계와 출시를 함께하는 프리랜서입니다."}
                    </p>
                    <div className="partner-facts">
                      <span>
                        <Briefcase size={13} aria-hidden="true" />
                        {person.careerYears === null
                          ? "경력 미등록"
                          : `경력 ${person.careerYears}년`}
                      </span>
                      <span>
                        <Star
                          size={13}
                          className={person.reviewCount ? "has-review" : ""}
                          aria-hidden="true"
                        />
                        {person.reviewCount > 0 ? (
                          <>
                            <strong>{person.averageRating.toFixed(1)}</strong>
                            <small>({person.reviewCount})</small>
                          </>
                        ) : (
                          "리뷰 준비 중"
                        )}
                      </span>
                    </div>
                    <ul className="partner-skills">
                      {person.skills.slice(0, 3).map((skill) => (
                        <li key={skill}>{skill}</li>
                      ))}
                      {person.skills.length > 3 && (
                        <li className="partner-extra-skill">
                          +{person.skills.length - 3}
                        </li>
                      )}
                    </ul>
                    <div className="partner-card-footer">
                      <div className="partner-rate">
                        {person.hourlyRate && person.hourlyRate > 0 ? (
                          <>
                            <strong>
                              {won(person.hourlyRate)}
                              <small>원</small>
                            </strong>
                            <span>/ 시간</span>
                          </>
                        ) : (
                          <strong className="partner-negotiable">
                            금액 협의
                          </strong>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelected(person)}
                        aria-label={`${person.name} 상세 및 포트폴리오 보기`}
                      >
                        상세 보기 <Maximize2 size={13} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
          <p className="partners-results-note">
            카드 이미지는 전문 분야를 보여주는 목업 예시입니다. 실제 작업물은
            프로필의 포트폴리오에서 확인해 주세요.
          </p>
        </section>
      </div>

      {/* Builder Detail Modal */}
      <DetailModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || "빌더 프로필"}
        subtitle={
          selected
            ? `${selected.category || "분야 미정"} · ${selected.careerYears !== null ? `경력 ${selected.careerYears}년 · ` : ""}리뷰 ${selected.reviewCount}개`
            : undefined
        }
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
                {selected.bio ? (
                  <LinkifiedText text={selected.bio} />
                ) : (
                  "아직 상세 소개가 등록되지 않았습니다."
                )}
              </p>
              {safeHttpUrl(selected.portfolioUrl) && (
                <p className="mt-3 text-xs">
                  <span className="font-bold text-wb-muted">포트폴리오 링크: </span>
                  <a
                    href={safeHttpUrl(selected.portfolioUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-wb-coral underline underline-offset-2 break-all hover:text-wb-coral-hover"
                  >
                    {selected.portfolioUrl}
                  </a>
                </p>
              )}
            </div>

            {/* Featured Portfolio Showcase Window */}
            <div className="rounded-2xl border border-wb-line bg-wb-ivory p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#fff4f1] text-wb-coral">
                    <FolderKanban size={15} aria-hidden="true" />
                  </span>
                  <p className="text-sm font-extrabold text-wb-ink">
                    대표 포트폴리오
                  </p>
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
                          <p className="mt-1.5 text-xs leading-5 text-wb-muted">
                            <LinkifiedText text={pf.detail} />
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-3 rounded-xl border border-dashed border-wb-line bg-white p-4 text-center text-xs text-wb-muted">
                  아직 등록된 대표 포트폴리오가 없어요. 프로필 관리에서 대표
                  작품을 추가할 수 있어요.
                </div>
              )}
            </div>

            {selected.skills.length > 0 && (
              <div className="wb-surface p-4">
                <p className="text-xs font-bold text-wb-ink">보유 기술 스택</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selected.skills.map((s) => (
                    <span
                      key={s}
                      className="rounded-full border border-wb-line bg-white px-3 py-1 text-xs font-medium text-wb-ink"
                    >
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
