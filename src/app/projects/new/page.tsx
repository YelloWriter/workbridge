import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ProjectForm, type ProjectFormValues } from "@/components/projects/project-form";
import { getViewer, isSupabaseConfigured } from "@/components/projects/server";
import { currentTime, kstDate, uuidPattern } from "@/components/projects/model";
import { buttonClass, Notice, PageShell } from "@/components/projects/ui";
import { createProject } from "@/app/projects/actions";
import { createClient } from "@/lib/supabase/server";
import {
  formatBlueprintForProject,
  LAUNCH_PACKS,
  type StoredBlueprint,
} from "@/components/studio/blueprint-schema";

const TITLE = "프로젝트 등록";
const DESCRIPTION = "세 단계로 간단하게 등록해요. AI 런칭 스튜디오 기획안이 있으면 바로 채워지고 2-빌더 릴레이 발주도 가능해요.";

export default function NewProjectPage({
  searchParams,
}: {
  searchParams: Promise<{ blueprint?: string | string[] }>;
}) {
  return (
    <PageShell title={TITLE} description={DESCRIPTION}>
      <Suspense fallback={<Notice>불러오고 있어요…</Notice>}>
        <NewProjectContent searchParams={searchParams} />
      </Suspense>
    </PageShell>
  );
}

async function NewProjectContent({
  searchParams,
}: {
  searchParams: Promise<{ blueprint?: string | string[] }>;
}) {
  await connection();
  const today = kstDate(currentTime());
  const params = await searchParams;
  const rawBlueprint = Array.isArray(params.blueprint) ? params.blueprint[0] : params.blueprint;
  const blueprintId = rawBlueprint && uuidPattern.test(rawBlueprint) ? rawBlueprint : null;

  // 키(.env.local)가 없으면 화면만 미리 보여 줍니다. 저장은 되지 않습니다.
  if (!isSupabaseConfigured()) {
    return <ProjectForm mode="create" action={createProject} today={today} preview cancelHref="/projects" />;
  }

  const next = blueprintId ? `/projects/new?blueprint=${blueprintId}` : "/projects/new";
  const viewer = await getViewer();
  if (!viewer.id) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (!viewer.role) redirect(`/onboarding/role?next=${encodeURIComponent(next)}`);
  if (viewer.role !== "client") return <Notice>프로젝트 등록은 창업가 계정에서 할 수 있어요. 내 프로필에서 역할을 바꿀 수 있습니다.</Notice>;
  // 창업가 프로필이 비어 있으면(이름이 없으면) 프로필 화면으로 보냈다가 돌아옵니다. (1번 명세)
  if (!viewer.name?.trim()) redirect(`/me/profile?next=${encodeURIComponent(next)}`);
  // 창업가 시나리오 1단계(#98): 회사 이름이나 업종이 비어 있으면 등록 폼 대신 먼저 채우라고 안내합니다.
  if (!viewer.companyName?.trim() || !viewer.businessField?.trim()) {
    return <ClientProfileGuide href={`/me/profile?next=${encodeURIComponent(next)}`} />;
  }

  let initial: ProjectFormValues | undefined;
  if (blueprintId) {
    const supabase = await createClient();
    const { data: bp } = await supabase
      .from("project_blueprints")
      .select("*")
      .eq("id", blueprintId)
      .eq("author_id", viewer.id)
      .is("deleted_at", null)
      .maybeSingle();
    if (bp) {
      const blueprint = { ...(bp as StoredBlueprint), total_amount: Number(bp.total_amount) };
      const packInfo = LAUNCH_PACKS.find((p) => p.id === blueprint.launch_pack);
      const endDate = kstDate(currentTime() + Math.max(7, Math.min(30, blueprint.estimated_days)) * 86400000);
      initial = {
        title: blueprint.title,
        description: formatBlueprintForProject(blueprint),
        category: blueprint.category,
        skills: blueprint.recommended_skills,
        budget: String(blueprint.total_amount),
        startDate: today,
        endDate,
        projectType: "outsourcing",
        clientLocation: "원격",
        termRole: "",
        termLevel: "",
        careerMin: "",
        careerMax: "",
        monthlyAmount: "",
        workLocation: "",
        launchPack: blueprint.launch_pack,
        blueprintId: blueprint.id,
        relayMode: packInfo?.defaultRelay ? "relay" : "single",
      };
    }
  }

  return (
    <div className="space-y-4">
      {initial?.blueprintId && (
        <Notice>
          AI 런칭 스튜디오 기획안을 불러왔어요. 필요한 부분만 다듬고 바로 빌더를 모집해 보세요.
        </Notice>
      )}
      <ProjectForm mode="create" action={createProject} initial={initial} today={today} cancelHref="/projects" />
    </div>
  );
}

function ClientProfileGuide({ href }: { href: string }) {
  return (
    <section aria-labelledby="client-profile-guide" className="rounded-2xl border border-slate-200 p-6 sm:p-8">
      <p className="text-sm font-semibold text-teal-700">등록 전에 한 가지만</p>
      <h2 id="client-profile-guide" className="mt-2 text-xl font-bold">창업가 정보를 먼저 적어 주세요</h2>
      <p className="mt-3 text-sm leading-relaxed text-slate-600">
        빌더는 프로젝트와 함께 창업가 정보를 보고 지원해요. 내 프로필에 <strong>회사 이름</strong>과 <strong>업종</strong>을 적으면,
        저장한 뒤 바로 이 등록 화면으로 돌아와요.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href={href} className={buttonClass}>프로필 채우기</Link>
      </div>
    </section>
  );
}
