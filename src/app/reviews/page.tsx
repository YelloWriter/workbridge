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

  return (
    <main className="wb-page py-14">
      <h1 className="text-3xl font-semibold">이용후기</h1>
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
