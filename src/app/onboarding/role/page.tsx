import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { RoleChoices } from "./role-choices";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured, safeNext, pathForRole } from "@/lib/supabase/profile";

export default function RolePage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">역할 선택을 준비하고 있습니다.</p>}>
      <RoleContent searchParams={searchParams} />
    </Suspense>
  );
}

async function RoleContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  await connection();
  const params = await searchParams;
  const next = safeNext(params.next);
  if (!isSupabaseConfigured()) {
    return <p className="p-8 text-center">Supabase 연결 정보가 아직 없습니다.</p>;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/onboarding/role?next=${encodeURIComponent(next)}`)}`);

  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (data?.role) redirect(pathForRole(data.role, next));

  return (
    <section className="mx-auto w-full max-w-2xl px-4 py-16">
      <h1 className="text-2xl font-semibold text-slate-900">WorkBridge에서 어떤 역할로 시작할까요?</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        창업가는 AI 런칭 스튜디오로 프로젝트를 열고, 빌더는 정리된 기획안으로 서비스를 완성해요. 나중에 프로필에서 바꿀 수 있어요.
      </p>
      <RoleChoices next={next} initialError={Boolean(params.error)} />
    </section>
  );
}
