import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";

export default function PartnersPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">파트너를 준비하고 있습니다.</p>}>
      <Partners />
    </Suspense>
  );
}

function grade(count: number, average: number) {
  if (count >= 5 && average >= 4.5) return "최우수";
  if (count >= 3 && average >= 4) return "우수";
  if (count >= 1) return "활동";
  return "기본";
}

async function Partners() {
  await connection();
  if (!isSupabaseConfigured()) return <p className="mx-auto max-w-3xl p-8">데이터베이스가 연결되지 않았습니다.</p>;
  const supabase = await createClient();
  const { data: people } = await supabase
    .from("profiles")
    .select("id, name, category, skills, career_years, bio")
    .eq("role", "freelancer")
    .is("deleted_at", null)
    .order("name");
  const ids = (people ?? []).map((person) => person.id);
  const { data: summaries } = ids.length
    ? await supabase.from("review_summaries").select("reviewee_id, average_rating, review_count").in("reviewee_id", ids)
    : { data: [] };
  const byId = new Map((summaries ?? []).map((row) => [row.reviewee_id, row]));
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-12">
      <h1 className="text-2xl font-semibold">파트너 찾기</h1>
      <p className="mt-2 text-sm text-slate-600">프리랜서의 분야와 받은 리뷰로 등급을 보여 줍니다.</p>
      <ul className="mt-6 space-y-3">
        {(people ?? []).length === 0 && <li className="text-sm text-slate-500">등록된 프리랜서가 없습니다.</li>}
        {(people ?? []).map((person) => {
          const summary = byId.get(person.id);
          const count = summary?.review_count ?? 0;
          const average = Number(summary?.average_rating ?? 0);
          return (
            <li key={person.id} className="rounded-lg border border-slate-200 p-4">
              <Link href={`/users/${person.id}`} className="font-medium underline">{person.name || "이름 없음"}</Link>
              <p className="mt-1 text-sm text-slate-600">{grade(count, average)} · {person.category || "분야 미정"} · 리뷰 {count}개</p>
              {person.skills?.length > 0 && <p className="mt-2 text-xs text-slate-500">{person.skills.join(" · ")}</p>}
            </li>
          );
        })}
      </ul>
    </main>
  );
}
