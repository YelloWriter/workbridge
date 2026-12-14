import Link from "next/link";
import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { StudioMotion } from "@/components/studio/studio-motion";
import { StudioForm } from "@/components/studio/studio-form";
import { StudioIntroduction } from "@/components/studio/studio-introduction";
import {
  LAUNCH_PACK_LABELS,
  type LaunchPack,
} from "@/components/studio/blueprint-schema";

export const maxDuration = 60;

export const metadata: Metadata = {
  title: "AI 런칭 스튜디오",
  description:
    "아이디어 한 줄만 말하면 AI가 무료 기획서·기능 우선순위·예상 견적을 1분 만에 정리하고 듀오 릴레이 빌더와 연결해 드립니다.",
  alternates: { canonical: "/studio" },
  openGraph: {
    title: "AI 런칭 스튜디오 | 빌드업",
    description:
      "아이디어 한 줄만 말하면 AI가 무료 기획서·기능 우선순위·예상 견적을 1분 만에 정리해 드립니다.",
    url: "/studio",
    images: [
      {
        url: "/images/home/hero-poster.jpg",
        width: 1280,
        height: 720,
        alt: "빌드업 AI 런칭 스튜디오",
      },
    ],
  },
};

export default function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ idea?: string | string[] }>;
}) {
  return (
    <main className="studio-page">
      <StudioMotion>
        <StudioIntroduction />
        <section
          id="studio-start"
          aria-labelledby="studio-start-title"
          tabIndex={-1}
          className="studio-application"
        >
          <div className="studio-application-inner">
            <div className="studio-application-heading" data-studio-reveal>
              <p className="studio-section-label">Start your idea</p>
              <h2 id="studio-start-title" className="studio-application-title">
                이제, 내 아이디어로 시작해 볼까요?
              </h2>
              <p className="mt-3 text-sm leading-6 text-wb-muted">
                아이디어를 적고, 사용할 기기와 런칭 팩을 선택하면 준비 끝이에요.
                AI가 정리한 기획서를 확인한 뒤 프로젝트 진행을 결정해 주세요.
              </p>
            </div>
            <Suspense
              fallback={
                <p
                  className="rounded-2xl border border-wb-line p-6 text-sm text-wb-muted"
                  role="status"
                >
                  아이디어 입력란을 준비하고 있어요…
                </p>
              }
            >
              <StudioContent searchParams={searchParams} />
            </Suspense>
          </div>
        </section>
      </StudioMotion>
    </main>
  );
}

async function StudioContent({
  searchParams,
}: {
  searchParams: Promise<{ idea?: string | string[] }>;
}) {
  await connection();
  const params = await searchParams;
  const initialIdea = Array.isArray(params.idea)
    ? (params.idea[0] ?? "")
    : (params.idea ?? "");

  let recent: {
    id: string;
    title: string;
    launch_pack: LaunchPack;
    total_amount: number;
    estimated_days: number;
    created_at: string;
  }[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (user) {
      const { data } = await supabase
        .from("project_blueprints")
        .select(
          "id, title, launch_pack, total_amount, estimated_days, created_at",
        )
        .eq("author_id", user.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(6);
      recent = (data ?? []) as typeof recent;
    }
  }

  return (
    <div className="space-y-12">
      <StudioForm initialIdea={initialIdea} />

      {recent.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-wb-ink">
              내가 만든 최근 AI 기획서
            </h2>
            <span className="text-xs text-wb-muted">총 {recent.length}건</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((item) => (
              <Link
                key={item.id}
                href={`/studio/${item.id}`}
                className="wb-card-interactive flex flex-col justify-between p-5"
              >
                <div>
                  <span className="inline-flex rounded-full bg-wb-cream px-2.5 py-0.5 text-[11px] font-semibold text-wb-coral">
                    {LAUNCH_PACK_LABELS[item.launch_pack] ?? "맞춤 프로젝트"}
                  </span>
                  <h3 className="mt-3 line-clamp-2 text-base font-bold leading-snug text-wb-ink">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-4 border-t border-wb-line pt-3 text-xs font-medium text-wb-muted">
                  예상{" "}
                  <strong className="text-wb-ink">
                    {Number(item.total_amount).toLocaleString("ko-KR")}원
                  </strong>{" "}
                  · 약 {item.estimated_days}일
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
