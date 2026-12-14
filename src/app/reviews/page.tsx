import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { ListRowsSkeleton } from "@/components/ui/skeleton";

export default function ReviewsPage() {
  return (
    <Suspense fallback={<main className="mx-auto max-w-5xl px-5 py-10"><ListRowsSkeleton count={4} /></main>}>
      <ReviewsContent />
    </Suspense>
  );
}

async function ReviewsContent() {
  await connection();
  if (!isSupabaseConfigured()) return <p className="wb-page py-14">Supabase 연결 정보가 아직 없습니다.</p>;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const { data: reviews, error } = await supabase
    .from("reviews")
    .select("id, rating, content, tags, created_at, reviewer_id, reviewee_id")
    .is("deleted_at", null)
    .order("created_at", { ascending: false })
    .limit(40);
  if (error) return <p className="wb-page py-14">이용후기를 불러오지 못했습니다.</p>;

  const ids = [...new Set((reviews ?? []).flatMap((review) => [review.reviewer_id, review.reviewee_id]))];
  const { data: people } = ids.length
    ? await supabase.from("profiles").select("id, name").in("id", ids)
    : { data: [] };
  const names = new Map((people ?? []).map((person) => [person.id, person.name || "이름 없음"]));
  const pending = user ? await pendingReviews(supabase, user.id) : [];

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14 space-y-8">
      <header className="rounded-3xl border border-wb-line bg-wb-cream px-6 py-8 sm:px-10">
        <p className="inline-flex rounded-full border border-wb-line bg-white px-3 py-1 text-xs font-semibold text-wb-coral">
          WorkBridge · 이용후기
        </p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-wb-ink sm:text-3xl">
          실제 완료된 계약에서 남긴 솔직한 협업 후기
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-wb-muted">
          창업가와 빌더가 거래를 마친 뒤 서로 남긴 평가입니다. 이메일과 결제 정보는 공개되지 않습니다.
        </p>
      </header>

      {user && (
        <section className="wb-card p-6">
          <h2 className="text-base font-bold text-wb-ink">내가 작성할 수 있는 리뷰</h2>
          <p className="mt-1 text-xs text-wb-muted">완료된 거래는 알림을 기다리지 않고 여기서 바로 리뷰를 남길 수 있어요.</p>
          <ul className="mt-4 space-y-2.5 text-sm">
            {pending.length === 0 && <li className="text-xs text-wb-muted">지금 작성할 리뷰가 없습니다.</li>}
            {pending.map((item) => (
              <li key={item.contractId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-wb-line bg-wb-cream/60 px-4 py-3">
                <span className="font-semibold text-wb-ink">{item.title}</span>
                <Link href={`/reviews/new/${item.contractId}`} className="rounded-full bg-wb-coral px-4 py-1.5 text-xs font-semibold text-white hover:bg-wb-coral-hover">리뷰 작성</Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {(reviews ?? []).length === 0 ? (
        <div className="wb-surface p-8 text-center">
          <p className="text-base font-bold text-wb-ink">아직 공개된 협업 후기가 없어요.</p>
          <p className="mt-1.5 text-sm text-wb-muted">첫 프로젝트를 완료하고 창업가·빌더의 첫 번째 후기를 남겨보세요.</p>
          <Link href="/studio" className="mt-5 inline-flex rounded-full bg-wb-coral px-5 py-2.5 text-xs font-semibold text-white hover:bg-wb-coral-hover">
            AI 런칭 스튜디오 시작하기
          </Link>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {(reviews ?? []).map((review) => (
            <li key={review.id} className="wb-card flex flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-xs font-bold text-wb-coral">
                    ★ {review.rating}.0
                  </span>
                  <Link href={`/users/${review.reviewee_id}`} className="text-xs font-semibold text-wb-muted hover:text-wb-coral">
                    프로필 →
                  </Link>
                </div>
                <p className="mt-2.5 text-xs font-semibold text-wb-ink">
                  {names.get(review.reviewer_id)} → {names.get(review.reviewee_id)}
                </p>
                <p className="mt-2.5 whitespace-pre-wrap text-sm leading-6 text-wb-muted">{review.content}</p>
              </div>
              {(review.tags ?? []).length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-wb-line pt-3">
                  {review.tags.map((tag: string) => (
                    <span key={tag} className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[11px] font-medium text-wb-ink">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

async function pendingReviews(supabase: Awaited<ReturnType<typeof createClient>>, userId: string) {
  const { data: contracts } = await supabase.from("contracts")
    .select("id, project_id")
    .or(`client_id.eq.${userId},freelancer_id.eq.${userId}`)
    .eq("status", "signed")
    .is("deleted_at", null);
  const rows = contracts ?? [];
  if (!rows.length) return [];
  const [{ data: projects }, { data: written }] = await Promise.all([
    supabase.from("projects").select("id, title, status").in("id", rows.map((row) => row.project_id)).eq("status", "completed"),
    supabase.from("reviews").select("contract_id").eq("reviewer_id", userId).in("contract_id", rows.map((row) => row.id)).is("deleted_at", null),
  ]);
  const done = new Set((written ?? []).map((review) => review.contract_id));
  const titles = new Map((projects ?? []).map((project) => [project.id, project.title as string]));
  return rows
    .filter((row) => titles.has(row.project_id) && !done.has(row.id))
    .map((row) => ({ contractId: row.id, title: titles.get(row.project_id) || "완료된 거래" }));
}
