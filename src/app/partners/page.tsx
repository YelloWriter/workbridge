import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { PartnersBrowser, type PartnerProfile } from "@/components/partners/partners-browser";
import { ChristmasPromoBanner } from "@/components/layout/christmas-promo-banner";

export const metadata: Metadata = {
  title: "빌더 찾기",
  description: "디자인 빌더부터 풀스택·앱 개발 빌더까지, 전문 분야·기술 스택·실제 리뷰 등급으로 스타트업 빌더를 찾아보세요.",
  alternates: { canonical: "/partners" },
  openGraph: {
    title: "빌더 찾기 | WorkBridge",
    description: "디자인 빌더부터 풀스택·앱 개발 빌더까지, 전문 분야·기술 스택·실제 리뷰 등급으로 스타트업 빌더를 찾아보세요.",
    url: "/partners",
    images: [{ url: "/images/home/hero-poster.jpg", width: 1280, height: 720, alt: "WorkBridge 빌더 찾기" }],
  },
};

export default function PartnersPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <header className="mb-8 flex flex-col justify-between gap-4 rounded-3xl border border-wb-line bg-wb-cream px-6 py-8 sm:flex-row sm:items-end sm:px-10">
        <div>
          <p className="inline-flex rounded-full border border-wb-line bg-white px-3 py-1 text-xs font-semibold text-wb-coral">
            WorkBridge · 빌더 찾기
          </p>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-wb-ink sm:text-3xl">
            아이디어를 출시까지 함께할 스타트업 빌더를 만나세요.
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-wb-muted">
            디자인 빌더부터 풀스택·앱 개발 빌더까지, 전문 분야·기술 스택·실제 리뷰 등급으로 바로 비교하고 프로젝트를 제안할 수 있어요.
          </p>
        </div>
        <Link
          href="/builder-benefits"
          className="wb-btn-pop inline-flex shrink-0 items-center justify-center rounded-full border border-wb-coral/30 bg-white px-4 py-2.5 text-xs font-bold text-wb-coral shadow-xs hover:bg-[#fff4f1]"
        >
          🎁 빌더 전용 혜택 보기
        </Link>
      </header>
      <Suspense fallback={null}>
        <Partners />
      </Suspense>
      <div className="mt-12">
        <ChristmasPromoBanner variant="founder" />
      </div>
    </main>
  );
}

function grade(count: number, average: number): PartnerProfile["grade"] {
  if (count >= 5 && average >= 4.5) return "최우수";
  if (count >= 3 && average >= 4) return "우수";
  if (count >= 1) return "활동";
  return "기본";
}

async function Partners() {
  await connection();
  if (!isSupabaseConfigured()) {
    return <p className="wb-surface p-6 text-sm text-wb-muted">데이터베이스가 연결되지 않았습니다.</p>;
  }
  const supabase = await createClient();
  const { data: people } = await supabase
    .from("profiles")
    .select("id, name, category, skills, career_years, bio, portfolio_url")
    .eq("role", "freelancer")
    .order("name");
  const ids = (people ?? []).map((person) => person.id);
  const [{ data: summaries }, { data: portfolioRows }] = ids.length
    ? await Promise.all([
        supabase.from("review_summaries").select("reviewee_id, average_rating, review_count").in("reviewee_id", ids),
        supabase
          .from("profile_entries")
          .select("id, user_id, title, detail, year")
          .eq("kind", "portfolio")
          .is("deleted_at", null)
          .in("user_id", ids)
          .order("year", { ascending: false }),
      ])
    : [{ data: [] }, { data: [] }];
  const byId = new Map((summaries ?? []).map((row) => [row.reviewee_id, row]));
  const portfoliosByUser = new Map<string, PartnerProfile["portfolios"]>();
  for (const row of portfolioRows ?? []) {
    const list = portfoliosByUser.get(row.user_id) ?? [];
    list.push({
      id: row.id,
      title: row.title,
      detail: row.detail ?? "",
      year: row.year ?? null,
    });
    portfoliosByUser.set(row.user_id, list);
  }

  const partners: PartnerProfile[] = (people ?? []).map((person) => {
    const summary = byId.get(person.id);
    const reviewCount = summary?.review_count ?? 0;
    const averageRating = Number(summary?.average_rating ?? 0);
    return {
      id: person.id,
      name: person.name || "이름 없음",
      category: person.category || "분야 미정",
      skills: Array.isArray(person.skills) ? person.skills : [],
      careerYears: person.career_years ?? null,
      bio: person.bio || "",
      portfolioUrl: person.portfolio_url || null,
      portfolios: portfoliosByUser.get(person.id) ?? [],
      reviewCount,
      averageRating,
      grade: grade(reviewCount, averageRating),
    };
  });

  return <PartnersBrowser partners={partners} />;
}
