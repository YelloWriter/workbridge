import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ProjectFilters } from "@/components/projects/filters";
import { getViewer, isSupabaseConfigured, listSavedFilters, searchProjects } from "@/components/projects/server";
import { listHref, parseListParams, sortLabels, type ListParams, type SortKey } from "@/components/projects/model";
import { ActionButton } from "@/components/projects/action-button";
import { SaveFilterForm } from "@/components/projects/saved-filters";
import { buttonClass, Notice, PageShell, Pagination, PreviewNotice, ProjectCard } from "@/components/projects/ui";
import { removeSavedFilter, saveFilter } from "@/app/projects/actions";
import { ProjectsGridSkeleton } from "@/components/ui/skeleton";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageShell
      title="프로젝트 찾기"
      description="모집 중인 프로젝트를 키워드와 조건으로 찾아보세요."
      actions={<Link href="/projects/new" className={buttonClass}>프로젝트 등록</Link>}
    >
      <Suspense fallback={<ProjectsGridSkeleton />}>
        <ProjectList searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}

async function ProjectList({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = parseListParams(await searchParams);
  const [{ items, total }, viewer] = await Promise.all([searchProjects(params), getViewer()]);
  const saved = await listSavedFilters(viewer.id);
  const last = Math.max(1, Math.ceil(total / 10));

  return (
    <>
      {!isSupabaseConfigured() && <PreviewNotice />}
      <ProjectFilters params={params} />
      {saved && <SavedFilters params={params} saved={saved} />}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-wb-muted">총 <b className="text-wb-ink">{total.toLocaleString("ko-KR")}</b>개{params.page > 1 && ` · ${params.page}/${last} 페이지`}</p>
        <nav aria-label="정렬" className="flex gap-1.5 text-xs font-semibold">
          {(Object.keys(sortLabels) as SortKey[]).map((key) => (
            <Link key={key} href={listHref(params, { sort: key, page: 1 })} aria-current={params.sort === key ? "true" : undefined}
              className={`rounded-full px-3.5 py-1.5 transition ${params.sort === key ? "bg-wb-forest text-white" : "border border-wb-line bg-white text-wb-muted hover:bg-wb-cream hover:text-wb-ink"}`}>
              {sortLabels[key]}
            </Link>
          ))}
        </nav>
      </div>
      {items.length === 0 ? (
        <Notice>조건에 맞는 프로젝트가 없어요. 검색어나 필터를 줄여 보세요. <Link href="/projects" className="underline">전체 보기</Link></Notice>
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
              <Link href={`/projects?${f.query}`} className="font-semibold text-teal-800 hover:underline">{f.name}</Link>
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
