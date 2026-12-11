"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import {
  featureSchema,
  summarizeBlueprint,
  type BlueprintFeature,
  type LaunchPack,
} from "@/components/studio/blueprint-schema";
import { generateStartupBlueprint } from "@/components/studio/generate-blueprint";

export type StudioActionState = {
  error?: string;
  success?: string;
};

const VALID_PACKS: LaunchPack[] = ["custom", "landing_1w", "web_mvp_3w", "app_launch_4w"];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function generateBlueprintAction(
  _prev: StudioActionState,
  form: FormData
): Promise<StudioActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "데이터베이스 연결이 준비되지 않았습니다." };
  }
  const idea = String(form.get("idea") ?? "").trim();
  const rawPack = String(form.get("launch_pack") ?? "web_mvp_3w") as LaunchPack;
  const launchPack: LaunchPack = VALID_PACKS.includes(rawPack) ? rawPack : "web_mvp_3w";

  if (idea.length < 5 || idea.length > 500) {
    return { error: "아이디어를 5자 이상 500자 이하로 적어 주세요." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(`/studio?idea=${encodeURIComponent(idea)}`)}`);
  }

  const generated = await generateStartupBlueprint(idea, launchPack);
  if (!generated.ok) {
    if (generated.reason === "not_ready") {
      return { error: "AI 기획 생성 키가 아직 설정되지 않았습니다. 관리자에게 문의해 주세요." };
    }
    if (generated.reason === "short") {
      return { error: "아이디어를 조금 더 구체적으로 적어 주세요." };
    }
    return { error: "AI 기획안을 정리하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
  }

  const v = generated.value;
  const { data, error } = await supabase
    .from("project_blueprints")
    .insert({
      author_id: user.id,
      idea_prompt: idea,
      launch_pack: launchPack,
      title: v.title,
      summary: v.summary,
      category: v.category,
      recommended_skills: v.recommended_skills,
      landing_draft: v.landing_draft,
      features: v.features,
      total_amount: v.total_amount,
      estimated_days: v.estimated_days,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: "기획안을 저장하지 못했어요. 0700 SQL이 실행되었는지 확인해 주세요." };
  }

  revalidatePath("/studio");
  redirect(`/studio/${data.id}`);
}

export async function updateBlueprintFeaturesAction(
  blueprintId: string,
  _prev: StudioActionState,
  form: FormData
): Promise<StudioActionState> {
  if (!isSupabaseConfigured()) return { error: "데이터베이스 연결이 준비되지 않았습니다." };
  if (!UUID_RE.test(blueprintId)) return { error: "올바른 기획안이 아닙니다." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/studio/${blueprintId}`)}`);

  const rawJson = String(form.get("features_json") ?? "");
  let parsedFeatures: BlueprintFeature[];
  try {
    const arr = JSON.parse(rawJson);
    if (!Array.isArray(arr) || arr.length < 1 || arr.length > 12) {
      return { error: "기능 목록은 1개 이상 12개 이하여야 해요." };
    }
    parsedFeatures = arr.map((item) => featureSchema.parse(item));
  } catch {
    return { error: "기능 목록 형식이 올바르지 않아요." };
  }

  if (!parsedFeatures.some((f) => f.priority === "must")) {
    return { error: "최소 1개 이상의 Must(필수) 기능을 남겨 주세요." };
  }

  const { totalAmount, totalDays } = summarizeBlueprint(parsedFeatures);
  const { error } = await supabase
    .from("project_blueprints")
    .update({
      features: parsedFeatures,
      total_amount: totalAmount,
      estimated_days: totalDays,
      updated_at: new Date().toISOString(),
    })
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null);

  if (error) return { error: "우선순위 변경을 저장하지 못했어요." };

  revalidatePath(`/studio/${blueprintId}`);
  return { success: "우선순위와 예상 견적을 저장했어요." };
}
