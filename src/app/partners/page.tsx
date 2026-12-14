import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import {
  PartnersBrowser,
  type PartnerProfile,
} from "@/components/partners/partners-browser";
import { demoPortrait } from "@/components/partners/demo-portraits";
import "@/components/partners/partners.css";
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
    <main className="partners-page mx-auto w-full max-w-[1440px] px-5 py-8 sm:px-8 sm:py-10">
      <header className="partners-intro">
        <div>
          <p className="partners-eyebrow">FIND YOUR NEXT PARTNER</p>
          <h1>함께 만들 사람을 찾고 있나요?</h1>
          <p className="partners-intro-copy">
            디자인부터 개발까지, 아이디어를 현실로 만드는 프리랜서를 만나보세요.
          </p>
        </div>
        <Link href="/builder-benefits" className="partners-benefit-link">
          프리랜서로 함께하기 <span aria-hidden="true">↗</span>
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
    return (
      <p className="wb-surface p-6 text-sm text-wb-muted">
        데이터베이스가 연결되지 않았습니다.
      </p>
    );
  }
  const supabase = await createClient();
  const { data: people } = await supabase
    .from("profiles")
    .select(
      "id, name, category, skills, career_years, bio, portfolio_url, avatar_url, hourly_rate",
    )
    .eq("role", "freelancer")
    .order("name");
  const ids = (people ?? []).map((person) => person.id);
  const [{ data: summaries }, { data: portfolioRows }] = ids.length
    ? await Promise.all([
        supabase
          .from("review_summaries")
          .select("reviewee_id, average_rating, review_count")
          .in("reviewee_id", ids),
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
      avatarUrl: person.avatar_url || demoPortrait(person.id),
      isDemoPortrait: !person.avatar_url && Boolean(demoPortrait(person.id)),
      hourlyRate: person.hourly_rate ?? null,
      portfolios: portfoliosByUser.get(person.id) ?? [],
      reviewCount,
      averageRating,
      grade: grade(reviewCount, averageRating),
    };
  });

  return <PartnersBrowser partners={partners} />;
}
