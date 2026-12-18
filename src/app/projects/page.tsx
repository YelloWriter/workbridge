import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { Compass, Cpu, Globe, Layers, Palette, Smartphone } from "lucide-react";
import { ProjectFilters } from "@/components/projects/filters";
import { getViewer, isSupabaseConfigured, listSavedFilters, searchProjects } from "@/components/projects/server";
import { createClient } from "@/lib/supabase/server";
import { listHref, parseListParams, sortLabels, type ListParams, type SortKey } from "@/components/projects/model";
import { ActionButton } from "@/components/projects/action-button";
import { SaveFilterForm } from "@/components/projects/saved-filters";
import { buttonClass, Notice, PageShell, Pagination, PreviewNotice, ProjectCard } from "@/components/projects/ui";
import { removeSavedFilter, saveFilter } from "@/app/projects/actions";
import { ChristmasPromoBanner } from "@/components/layout/christmas-promo-banner";

export const metadata: Metadata = {
  title: "프로젝트 찾기",
  description: "웹 개발, 앱 개발, 디자인, 데이터·AI, 기획 등 모집 중인 스타트업 프로젝트를 탐색하고 바로 지원하세요.",
  alternates: { canonical: "/projects" },
  openGraph: {
    title: "프로젝트 찾기 | 빌드업",
    description: "웹 개발, 앱 개발, 디자인, 데이터·AI, 기획 등 모집 중인 스타트업 프로젝트를 탐색하고 바로 지원하세요.",
    url: "/projects",
    images: [{ url: "/images/home/hero-poster.jpg", width: 1280, height: 720, alt: "빌드업 프로젝트 찾기" }],
  },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageShell
      title="프로젝트 찾기"
      description="모집 중인 프로젝트를 키워드와 조건으로 찾아보세요."
      actions={<Link href="/projects/new" className={buttonClass}>프로젝트 등록</Link>}
    >
      <div className="mb-6">
        <ChristmasPromoBanner variant="builder" />
      </div>
      <Suspense fallback={null}>
        <ProjectList searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}

const PROJECT_CATEGORY_CARDS = [
  { id: "", label: "전체 프로젝트", sub: "모든 모집 분야", icon: Layers, tint: "bg-[#fff4f1] text-wb-coral" },
  { id: "웹 개발", label: "웹 개발", sub: "Next · SaaS · 커머스", icon: Globe, tint: "bg-[#eef7f1] text-[#2f7d4e]" },
  { id: "앱 개발", label: "앱 개발", sub: "Flutter · iOS · Android", icon: Smartphone, tint: "bg-[#fef2f2] text-[#d9534f]" },
  { id: "디자인", label: "디자인", sub: "UI/UX · 브랜딩", icon: Palette, tint: "bg-[#fff4f1] text-wb-coral" },
  { id: "데이터·AI", label: "데이터·AI", sub: "LLM · 챗봇 · 분석", icon: Cpu, tint: "bg-[#fef8eb] text-[#b87918]" },
  { id: "기획", label: "기획", sub: "PRD · 정책 설계", icon: Compass, tint: "bg-[#eef2ff] text-[#4355c4]" },
] as const;

async function ProjectList({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = parseListParams(await searchParams);
  const [{ items, total }, viewer, categoryRows] = await Promise.all([
    searchProjects(params),
    getViewer(),
    isSupabaseConfigured()
      ? createClient().then((sb) =>
          sb.from("projects").select("category").eq("status", "recruiting").is("deleted_at", null)
        )
      : Promise.resolve({ data: [] }),
  ]);
  const saved = await listSavedFilters(viewer.id);
  const last = Math.max(1, Math.ceil(total / 10));

  const catCounts = new Map<string, number>();
  let allRecruitingCount = 0;
  for (const row of categoryRows.data ?? []) {
    const cat = String((row as { category?: string }).category ?? "");
    allRecruitingCount += 1;
    catCounts.set(cat, (catCounts.get(cat) ?? 0) + 1);
  }

  return (
    <>
      {!isSupabaseConfigured() && <PreviewNotice />}

      {/* Category Icon Tile Dock (Matching /partners style) */}
      <section aria-label="프로젝트 분야 선택" className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        {PROJECT_CATEGORY_CARDS.map((card) => {
          const Icon = card.icon;
          const active = (params.category ?? "") === card.id;
          const count = card.id === "" ? allRecruitingCount : (catCounts.get(card.id) ?? 0);
          return (
            <Link
              key={card.label}
              href={listHref(params, { category: card.id, page: 1 })}
              scroll={false}
              aria-current={active ? "page" : undefined}
              className={`wb-btn-pop group flex flex-col justify-between rounded-[22px] border p-4 text-left transition-all ${
                active
                  ? "border-wb-forest bg-wb-forest text-white shadow-[0_14px_30px_rgba(39,45,40,0.18)]"
                  : "border-wb-line bg-white text-wb-ink hover:border-wb-coral/50 hover:shadow-[0_10px_24px_rgba(226,99,82,0.08)]"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${
                    active ? "bg-wb-coral text-white" : card.tint
                  }`}
                >
                  <Icon size={18} aria-hidden="true" />
                </span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold tabular-nums ${
                    active ? "bg-white/15 text-white" : "bg-wb-cream text-wb-muted"
                  }`}
                >
                  {count}건
                </span>
              </div>
              <div className="mt-3.5">
                <p className={`text-sm font-extrabold tracking-tight ${active ? "text-white" : "text-wb-ink"}`}>
                  {card.label}
                </p>
                <p className={`mt-0.5 text-[11px] ${active ? "text-white/70" : "text-wb-muted"}`}>
                  {card.sub}
                </p>
              </div>
            </Link>
          );
        })}
      </section>

      <ProjectFilters params={params} />
      {saved && <SavedFilters params={params} saved={saved} />}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-wb-muted">총 <b className="text-wb-ink">{total.toLocaleString("ko-KR")}</b>개{params.page > 1 && ` · ${params.page}/${last} 페이지`}</p>
        <nav aria-label="정렬" className="flex gap-1.5 text-xs font-semibold">
          {(Object.keys(sortLabels) as SortKey[]).map((key) => (
            <Link key={key} href={listHref(params, { sort: key, page: 1 })} scroll={false} aria-current={params.sort === key ? "true" : undefined}
              className={`rounded-full px-3.5 py-1.5 transition ${params.sort === key ? "bg-wb-forest text-white" : "border border-wb-line bg-white text-wb-muted hover:bg-wb-cream hover:text-wb-ink"}`}>
              {sortLabels[key]}
            </Link>
          ))}
        </nav>
      </div>
      {items.length === 0 ? (
        <Notice>조건에 맞는 프로젝트가 없어요. 검색어나 필터를 줄여 보세요. <Link href="/projects" scroll={false} className="underline">전체 보기</Link></Notice>
      ) : (
        <div className="grid gap-5 md:grid-cols-2">{items.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
      )}
      <Pagination params={params} total={total} />
    </>
  );
}

/** 로그인한 사람의 저장 필터 (이슈 #59). 표(0206)가 없거나 로그인 전이면 그리지 않는다. */
function SavedFilters({ params, saved }: { params: ListParams; saved: { id: string; name: string; query: string }[] }) {
  const href = listHref(params, { page: 1 });
  const query = href.includes("?") ? href.slice(href.indexOf("?") + 1) : "";
  return (
    <section aria-label="저장한 필터" className="mb-6 space-y-3 rounded-2xl border border-slate-200 p-4 sm:p-6">
      <h2 className="text-sm font-semibold text-slate-700">저장한 필터 <span className="font-normal text-slate-500">({saved.length}/20)</span></h2>
      {saved.length === 0 ? (
        <p className="text-sm text-slate-500">아직 저장한 필터가 없어요. 검색어나 필터를 고른 뒤 이름을 붙여 저장해 보세요.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {saved.map((f) => (
            <li key={f.id} className="flex items-center gap-1 rounded-full border border-slate-300 py-1 pl-3 pr-1 text-sm">
              <Link href={`/projects?${f.query}`} scroll={false} className="font-semibold text-teal-800 hover:underline">{f.name}</Link>
              <ActionButton action={removeSavedFilter.bind(null, f.id)} label="✕" pendingLabel="…"
                className="rounded-full px-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900" />
            </li>
          ))}
        </ul>
      )}
      {query && <SaveFilterForm action={saveFilter.bind(null, query)} />}
    </section>
  );
}
