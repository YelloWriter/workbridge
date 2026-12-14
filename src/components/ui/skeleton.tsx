export function Skeleton({ className = "" }: { className?: string }) {
  return <div aria-hidden="true" className={`wb-skeleton ${className}`} />;
}

/** Toss/Baemin-style shimmering Builder Directory skeleton (/partners) */
export function PartnersGridSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="빌더 목록을 불러오는 중">
      <span className="sr-only">빌더 목록을 불러오고 있어요</span>
      {/* Filter Bar Skeleton */}
      <div className="wb-card flex flex-wrap items-center gap-3 p-4">
        <Skeleton className="h-10 flex-1 min-w-[200px] rounded-full" />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-9 w-20 rounded-full" />
          <Skeleton className="h-9 w-20 rounded-full" />
          <Skeleton className="h-9 w-24 rounded-full" />
          <Skeleton className="h-9 w-20 rounded-full" />
        </div>
      </div>

      {/* 6 Builder Profile Cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="wb-card flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center gap-3.5">
                <Skeleton className="h-12 w-12 shrink-0 rounded-2xl" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-3 w-40" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-5/6" />
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-14 rounded-full" />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-between border-t border-wb-line pt-4">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-8 w-20 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Toss/Baemin-style shimmering Project List skeleton (/projects, /me/projects, /me/bookmarks) */
export function ProjectsGridSkeleton({ showFilter = true }: { showFilter?: boolean }) {
  return (
    <div className="space-y-6" role="status" aria-label="프로젝트 목록을 불러오는 중">
      <span className="sr-only">프로젝트 목록을 불러오고 있어요</span>
      {showFilter && (
        <div className="wb-card flex flex-wrap items-center gap-3 p-4">
          <Skeleton className="h-10 flex-1 min-w-[200px] rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-24 rounded-full" />
        </div>
      )}
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="wb-card flex flex-col justify-between p-6">
            <div>
              <div className="flex items-center justify-between gap-2">
                <Skeleton className="h-5 w-16 rounded-full" />
                <Skeleton className="h-4 w-24" />
              </div>
              <Skeleton className="mt-3.5 h-5 w-11/12" />
              <div className="mt-2.5 space-y-2">
                <Skeleton className="h-3.5 w-full" />
                <Skeleton className="h-3.5 w-4/5" />
              </div>
              <div className="mt-4 flex flex-wrap gap-1.5">
                <Skeleton className="h-6 w-14 rounded-full" />
                <Skeleton className="h-6 w-16 rounded-full" />
                <Skeleton className="h-6 w-12 rounded-full" />
              </div>
            </div>
            <div className="mt-5 border-t border-wb-line pt-4 space-y-2.5">
              <div className="flex items-end justify-between">
                <div className="space-y-1.5">
                  <Skeleton className="h-3 w-14" />
                  <Skeleton className="h-5 w-28" />
                </div>
                <Skeleton className="h-7 w-16 rounded-full" />
              </div>
              <div className="flex items-center justify-between">
                <Skeleton className="h-3 w-16" />
                <Skeleton className="h-3 w-14" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Toss/Baemin-style shimmering Studio Form skeleton (/studio) */
export function StudioFormSkeleton() {
  return (
    <div className="wb-card space-y-7 p-6 sm:p-8" role="status" aria-label="스튜디오를 불러오는 중">
      <span className="sr-only">AI 런칭 스튜디오를 불러오고 있어요</span>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Skeleton className="h-10 w-72 rounded-xl" />
        <Skeleton className="h-8 w-40 rounded-full" />
      </div>
      <div className="space-y-2.5">
        <Skeleton className="h-4 w-48" />
        <Skeleton className="h-28 w-full rounded-2xl" />
        <div className="flex flex-wrap gap-2">
          <Skeleton className="h-7 w-56 rounded-full" />
          <Skeleton className="h-7 w-48 rounded-full" />
        </div>
      </div>
      <div className="flex justify-center">
        <Skeleton className="h-11 w-48 rounded-full" />
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, idx) => (
          <div key={idx} className="wb-card flex flex-col justify-between p-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-6 w-40" />
              <Skeleton className="h-3.5 w-full" />
              <Skeleton className="h-10 w-full rounded-full" />
              <Skeleton className="h-7 w-28" />
              <div className="space-y-2.5 pt-2">
                <Skeleton className="h-3.5 w-11/12" />
                <Skeleton className="h-3.5 w-5/6" />
                <Skeleton className="h-3.5 w-4/5" />
                <Skeleton className="h-3.5 w-3/4" />
              </div>
            </div>
            <Skeleton className="mt-6 h-3 w-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Home Live Relay Banner Skeleton */
export function RelayBannerSkeleton() {
  return (
    <div className="wb-card space-y-5 p-6 sm:p-8" role="status" aria-label="릴레이 현황을 불러오는 중">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="h-5 w-52" />
        <Skeleton className="h-7 w-32 rounded-full" />
      </div>
      <div className="rounded-[24px] border border-wb-line bg-wb-ivory p-6 space-y-5">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-48" />
          <Skeleton className="h-5 w-12" />
        </div>
        <Skeleton className="h-3 w-full rounded-full" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="rounded-2xl border border-wb-line bg-white p-4 space-y-2.5 flex flex-col items-center">
              <Skeleton className="h-10 w-10 rounded-2xl" />
              <Skeleton className="h-3 w-12" />
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-3 w-16" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Generic List Rows Skeleton (contracts, notifications, applications, payments, reviews) */
export function ListRowsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="space-y-4" role="status" aria-label="목록을 불러오는 중">
      <span className="sr-only">목록을 불러오고 있어요</span>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="wb-card flex flex-wrap items-center justify-between gap-4 p-5">
          <div className="flex-1 min-w-[220px] space-y-2.5">
            <div className="flex items-center gap-2">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-4 w-28" />
            </div>
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-3.5 w-1/2" />
          </div>
          <Skeleton className="h-9 w-24 rounded-full" />
        </div>
      ))}
    </div>
  );
}

/** Detail / Workspace / Blueprint Skeleton */
export function DetailCardSkeleton() {
  return (
    <div className="space-y-6" role="status" aria-label="상세 화면을 불러오는 중">
      <span className="sr-only">화면을 불러오고 있어요</span>
      <div className="wb-card space-y-4 p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-6 w-20 rounded-full" />
        </div>
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <div className="grid gap-5 lg:grid-cols-3">
        <div className="wb-card lg:col-span-2 space-y-3 p-6">
          <Skeleton className="h-5 w-36" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-11/12" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-28 w-full rounded-2xl" />
        </div>
        <div className="wb-card space-y-3 p-6">
          <Skeleton className="h-5 w-28" />
          <Skeleton className="h-10 w-full rounded-full" />
          <Skeleton className="h-10 w-full rounded-full" />
          <Skeleton className="h-24 w-full rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
