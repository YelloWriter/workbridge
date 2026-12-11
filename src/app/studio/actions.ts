"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import {
  featureSchema,
  prdDocSchema,
  summarizeBlueprint,
  type AiReviewItem,
  type BlueprintFeature,
  type LaunchPack,
  type PrdDoc,
  type ReviewDecision,
  type StoredBlueprint,
  type WireframeCard,
  type WireframeStatus,
} from "@/components/studio/blueprint-schema";
import {
  enrichExistingBlueprint,
  generateStartupBlueprint,
} from "@/components/studio/generate-blueprint";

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
  const deviceHint = String(form.get("device_env") ?? "").trim().slice(0, 80);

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

  const generated = await generateStartupBlueprint(idea, launchPack, deviceHint);
  if (!generated.ok) {
    if (generated.reason === "not_ready") {
      return { error: "AI 기획 생성 키가 아직 설정되지 않았습니다. 관리자에게 문의해 주세요." };
    }
    if (generated.reason === "short") {
      return { error: "아이디어를 조금 더 구체적으로 적어 주세요." };
    }
    return { error: "AI 기획서를 정리하지 못했어요. 잠시 뒤 다시 시도해 주세요." };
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
      prd_doc: v.prd_doc ?? {},
      user_flows: v.user_flows ?? [],
      wireframes: v.wireframes ?? [],
      ai_reviews: v.ai_reviews ?? [],
      total_amount: v.total_amount,
      estimated_days: v.estimated_days,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: "기획서를 저장하지 못했어요. 0720 SQL이 적용되었는지 확인해 주세요." };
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
  return { success: "기능명세서 우선순위와 예상 견적을 저장했어요." };
}

export async function updateBlueprintPrdAction(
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

  const rawJson = String(form.get("prd_json") ?? "");
  let parsedPrd: PrdDoc;
  try {
    parsedPrd = prdDocSchema.parse(JSON.parse(rawJson));
  } catch {
    return { error: "PRD 입력 내용이 너무 짧거나 형식이 올바르지 않아요." };
  }

  const { error } = await supabase
    .from("project_blueprints")
    .update({
      prd_doc: parsedPrd,
      updated_at: new Date().toISOString(),
    })
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null);

  if (error) return { error: "PRD 변경 내용을 저장하지 못했어요." };

  revalidatePath(`/studio/${blueprintId}`);
  return { success: "PRD 요구사항 문서를 저장했어요." };
}

export async function decideWireframeAction(
  blueprintId: string,
  wireframeId: string,
  status: WireframeStatus
): Promise<StudioActionState> {
  if (!isSupabaseConfigured()) return { error: "데이터베이스 연결이 준비되지 않았습니다." };
  if (!UUID_RE.test(blueprintId)) return { error: "올바른 기획안이 아닙니다." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "로그인이 필요합니다." };

  const { data } = await supabase
    .from("project_blueprints")
    .select("wireframes")
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  const list = (Array.isArray(data?.wireframes) ? data.wireframes : []) as WireframeCard[];
  const next = list.map((wf) => (wf.id === wireframeId ? { ...wf, status } : wf));

  const { error } = await supabase
    .from("project_blueprints")
    .update({ wireframes: next, updated_at: new Date().toISOString() })
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null);

  if (error) return { error: "와이어프레임 상태를 저장하지 못했어요." };
  revalidatePath(`/studio/${blueprintId}`);
  return { success: status === "confirmed" ? "와이어프레임을 확정했어요." : "수정 필요로 표시했어요." };
}

export async function decideAiReviewAction(
  blueprintId: string,
  reviewId: string,
  decision: Exclude<ReviewDecision, "pending">
): Promise<StudioActionState> {
  if (!isSupabaseConfigured()) return { error: "데이터베이스 연결이 준비되지 않았습니다." };
  if (!UUID_RE.test(blueprintId)) return { error: "올바른 기획안이 아닙니다." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "로그인이 필요합니다." };

  const { data } = await supabase
    .from("project_blueprints")
    .select("ai_reviews, prd_doc")
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  const reviews = (Array.isArray(data?.ai_reviews) ? data.ai_reviews : []) as AiReviewItem[];
  const target = reviews.find((r) => r.id === reviewId);
  if (!target) return { error: "검토 항목을 찾지 못했어요." };

  const nextReviews = reviews.map((r) => (r.id === reviewId ? { ...r, status: decision } : r));
  const currentPrd = (data?.prd_doc && typeof data.prd_doc === "object" ? data.prd_doc : {}) as Partial<PrdDoc>;
  let nextPrd = currentPrd;
  if (decision === "approved") {
    const existingNotes = Array.isArray(currentPrd.approved_notes) ? currentPrd.approved_notes : [];
    const note = `[${target.perspective.toUpperCase()} · ${target.title}] ${target.suggestion}`;
    const merged = existingNotes.includes(note) ? existingNotes : [...existingNotes, note];
    nextPrd = { ...currentPrd, approved_notes: merged };
  }

  const { error } = await supabase
    .from("project_blueprints")
    .update({
      ai_reviews: nextReviews,
      prd_doc: nextPrd,
      updated_at: new Date().toISOString(),
    })
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null);

  if (error) return { error: "검토 결정을 저장하지 못했어요." };
  revalidatePath(`/studio/${blueprintId}`);
  return {
    success:
      decision === "approved"
        ? "AI 제안을 승인해 PRD 보완 결정 사항에 반영했어요."
        : "해당 제안을 무시 처리했어요.",
  };
}

export async function enrichBlueprintAction(
  blueprintId: string,
  _prev: StudioActionState
): Promise<StudioActionState> {
  if (!isSupabaseConfigured()) return { error: "데이터베이스 연결이 준비되지 않았습니다." };
  if (!UUID_RE.test(blueprintId)) return { error: "올바른 기획안이 아닙니다." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "로그인이 필요합니다." };

  const { data } = await supabase
    .from("project_blueprints")
    .select("*")
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!data) return { error: "기획안을 찾지 못했어요." };
  const enriched = await enrichExistingBlueprint({
    ...(data as StoredBlueprint),
    total_amount: Number(data.total_amount),
  });
  if (!enriched.ok) {
    return { error: "AI 기획서 보강에 실패했어요. 잠시 뒤 다시 시도해 주세요." };
  }

  const { error } = await supabase
    .from("project_blueprints")
    .update({
      prd_doc: enriched.value.prd_doc,
      user_flows: enriched.value.user_flows,
      wireframes: enriched.value.wireframes,
      ai_reviews: enriched.value.ai_reviews,
      updated_at: new Date().toISOString(),
    })
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null);

  if (error) return { error: "보강 결과를 저장하지 못했어요." };
  revalidatePath(`/studio/${blueprintId}`);
  return { success: "PRD · 유저플로우 · 와이어프레임 · 5대 관점 AI 검토를 생성했어요." };
}
