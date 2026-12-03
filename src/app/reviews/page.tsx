import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";

export default function ReviewsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center">이용후기를 준비하고 있습니다.</p>}>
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
    <main className="wb-page py-14">
      <h1 className="text-3xl font-semibold">이용후기</h1>
      {user && (
        <section className="mt-8 rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-semibold">내가 쓸 리뷰</h2>
          <p className="mt-1 text-sm text-slate-600">완료된 거래는 알림을 기다리지 않고 여기서 바로 리뷰를 남길 수 있습니다.</p>
          <ul className="mt-4 space-y-2 text-sm">
            {pending.length === 0 && <li className="text-slate-500">지금 작성할 리뷰가 없습니다.</li>}
            {pending.map((item) => (
              <li key={item.contractId} className="flex flex-wrap items-center justify-between gap-3">
                <span>{item.title}</span>
                <Link href={`/reviews/new/${item.contractId}`} className="rounded-lg bg-teal-800 px-3 py-2 text-white">리뷰 작성</Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">완료된 계약에서 서로 남긴 리뷰입니다. 이메일과 결제 정보는 보여 주지 않습니다.</p>
      <ul className="mt-8 space-y-4">
        {(reviews ?? []).length === 0 && <li className="text-sm text-slate-500">아직 공개된 후기가 없습니다.</li>}
        {(reviews ?? []).map((review) => (
          <li key={review.id} className="rounded-2xl border border-slate-200 p-5">
            <p className="text-sm font-medium">{review.rating}점 · {names.get(review.reviewer_id)} → {names.get(review.reviewee_id)}</p>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{review.content}</p>
            {(review.tags ?? []).length > 0 && <p className="mt-2 text-xs text-slate-500">{review.tags.join(" · ")}</p>}
            <p className="mt-2 text-xs text-slate-400">
              <Link href={`/users/${review.reviewee_id}`} className="underline">프로필</Link>
            </p>
          </li>
        ))}
      </ul>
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
