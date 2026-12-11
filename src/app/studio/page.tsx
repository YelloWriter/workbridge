import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { StudioForm } from "@/components/studio/studio-form";
import { LAUNCH_PACK_LABELS, type LaunchPack } from "@/components/studio/blueprint-schema";

export const maxDuration = 60;

export default function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ idea?: string | string[] }>;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-16">
      <p className="text-sm font-semibold text-teal-700">WorkBridge · AI 런칭 스튜디오</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
        아이디어 한 줄이면 기획·견적이 끝나요.
      </h1>
      <p className="mt-3 mb-8 text-sm leading-6 text-slate-600">
        기획서 몰라도 괜찮아요. 만들고 싶은 서비스를 한 줄로 적으면 AI가 핵심 기능·우선순위·예상 견적 근거·랜딩 초안을 1분 만에 정리해 드려요.
      </p>
      <Suspense fallback={<p className="text-sm text-slate-500">불러오고 있어요…</p>}>
        <StudioContent searchParams={searchParams} />
      </Suspense>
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
  const initialIdea = Array.isArray(params.idea) ? params.idea[0] ?? "" : params.idea ?? "";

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
        .select("id, title, launch_pack, total_amount, estimated_days, created_at")
        .eq("author_id", user.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(6);
      recent = (data ?? []) as typeof recent;
    }
  }

  return (
    <div className="space-y-10">
      <StudioForm initialIdea={initialIdea} />

      {recent.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-slate-900">내가 만든 최근 기획안</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {recent.map((item) => (
              <Link
                key={item.id}
                href={`/studio/${item.id}`}
                className="rounded-xl border border-slate-200 bg-white p-5 hover:border-teal-700"
              >
                <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                  {LAUNCH_PACK_LABELS[item.launch_pack] ?? "맞춤 프로젝트"}
                </span>
                <h3 className="mt-2 font-semibold text-slate-900">{item.title}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  예상 {Number(item.total_amount).toLocaleString("ko-KR")}원 · 약 {item.estimated_days}일
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
