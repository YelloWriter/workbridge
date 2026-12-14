import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { findSimilarProjects, isSupabaseConfigured, searchProjects } from "@/components/projects/server";
import { BASE_LIST_PARAMS } from "@/components/projects/model";
import { buttonClass, inputClass, Notice, PageShell, PreviewNotice, ProjectCard } from "@/components/projects/ui";
import { ProjectPortfolioMarquee } from "@/components/projects/portfolio-marquee";
import { ProjectsGridSkeleton } from "@/components/ui/skeleton";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** 만들고 싶은 것을 문장으로 적으면 비슷한 프로젝트를 보여 준다. (이슈 #60) */
export default function SimilarProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <PageShell
      title="비슷한 프로젝트 찾기"
      description="만들고 싶은 것을 문장으로 적으면, 제목·기술·설명이 비슷한 프로젝트를 먼저 보여 드려요."
    >
      <Suspense fallback={<ProjectsGridSkeleton showFilter={false} />}>
        <SimilarList searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}

async function SimilarList({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const raw = (await searchParams).text;
  const text = (Array.isArray(raw) ? raw[0] : raw ?? "").trim().slice(0, 500);
  const [items, showcase] = await Promise.all([
    text ? findSimilarProjects(text) : Promise.resolve([]),
    searchProjects({ ...BASE_LIST_PARAMS, status: "recruiting" }, 20).catch(() => ({ items: [] })),
  ]);
  return (
    <>
      {!isSupabaseConfigured() && <PreviewNotice />}
      <form action="/projects/similar" method="get" className="wb-card mb-6 space-y-3 p-5 sm:p-6">
        <label className="block text-sm font-bold text-wb-ink">만들고 싶은 것
          <textarea name="text" required maxLength={500} rows={3} defaultValue={text} className={inputClass}
            placeholder="예: 상품을 검색하고 장바구니에 담는 쇼핑몰 웹 화면을 만들고 싶어요" />
        </label>
        <button type="submit" className={`${buttonClass} wb-btn-primary px-6 py-3 text-sm`}>비슷한 프로젝트 찾기</button>
      </form>
      {!text ? (
        <Notice>문장을 적고 찾기를 눌러 주세요. 아래에서 지금 등록된 프로젝트 사례들도 바로 둘러볼 수 있어요.</Notice>
      ) : items.length === 0 ? (
        <Notice>비슷한 프로젝트를 찾지 못했어요. 다른 낱말로 적어 보거나 <Link href="/projects" className="underline">전체 프로젝트</Link>를 둘러보세요.</Notice>
      ) : (
        <>
          <p className="mb-4 text-sm text-wb-muted">비슷한 순서로 <b className="text-wb-ink">{items.length}</b>개 (모집이 끝난 프로젝트도 사례로 함께 보여요)</p>
          <div className="space-y-4">{items.map((project) => <ProjectCard key={project.id} project={project} />)}</div>
        </>
      )}

      <ProjectPortfolioMarquee projects={showcase.items} />
    </>
  );
}
