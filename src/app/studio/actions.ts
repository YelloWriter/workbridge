"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import {
  featureSchema,
  prdDocSchema,
  summarizeBlueprint,
  type ActivityActor,
  type ActivityLogEntry,
  type AiReviewItem,
  type BlueprintFeature,
  type LaunchPack,
  type PendingProposal,
  type PrdDoc,
  type ReviewDecision,
  type StoredBlueprint,
  type WireframeCard,
  type WireframeStatus,
} from "@/components/studio/blueprint-schema";
import {
  enrichExistingBlueprint,
  generateCopilotProposal,
  generateStartupBlueprint,
} from "@/components/studio/generate-blueprint";

export type StudioActionState = {
  error?: string;
  success?: string;
  proposal?: PendingProposal;
};

const VALID_PACKS: LaunchPack[] = ["custom", "landing_1w", "web_mvp_3w", "app_launch_4w"];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function appendLog(
  existing: unknown,
  actor: ActivityActor,
  eventType: string,
  summary: string,
  isDecision = false
): ActivityLogEntry[] {
  const prev = (Array.isArray(existing) ? existing : []) as ActivityLogEntry[];
  const decisionCount = prev.filter((item) => Boolean(item.decision_code)).length;
  const entry: ActivityLogEntry = {
    id: `log_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    ...(isDecision ? { decision_code: `D-${String(decisionCount + 1).padStart(2, "0")}` } : {}),
    actor,
    event_type: eventType,
    summary: summary.slice(0, 380),
    created_at: new Date().toISOString(),
  };
  return [entry, ...prev].slice(0, 60);
}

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
  const initialLogs = appendLog(
    [],
    "ai",
    "blueprint.generated",
    `AI가 PRD · 기능명세 ${v.features.length}개 · 유저플로우 ${v.user_flows?.length ?? 0}단계 · 와이어프레임 ${v.wireframes?.length ?? 0}개 · 5대 관점 검토를 생성했습니다.`
  );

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
      pending_proposals: [],
      activity_logs: initialLogs,
      total_amount: v.total_amount,
      estimated_days: v.estimated_days,
    })
    .select("id")
    .single();

  if (error || !data) {
    return { error: "기획서를 저장하지 못했어요. 0730 SQL이 적용되었는지 확인해 주세요." };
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

  const { data: current } = await supabase
    .from("project_blueprints")
    .select("activity_logs")
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  const { totalAmount, totalDays } = summarizeBlueprint(parsedFeatures);
  const nextLogs = appendLog(
    current?.activity_logs,
    "founder",
    "features.updated",
    `기능 우선순위를 저장해 예상 견적을 ${totalAmount.toLocaleString("ko-KR")}원(약 ${totalDays}일)으로 확정했습니다.`,
    true
  );

  const { error } = await supabase
    .from("project_blueprints")
    .update({
      features: parsedFeatures,
      total_amount: totalAmount,
      estimated_days: totalDays,
      activity_logs: nextLogs,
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

  const { data: current } = await supabase
    .from("project_blueprints")
    .select("activity_logs")
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  const resolvedGaps = parsedPrd.field_gaps.filter((g) => g.resolved).length;
  const nextLogs = appendLog(
    current?.activity_logs,
    "founder",
    "prd.updated",
    `PRD 본문 및 빈칸 진단(${resolvedGaps}/${parsedPrd.field_gaps.length} 확인 완료)을 저장했습니다.`,
    true
  );

  const { error } = await supabase
    .from("project_blueprints")
    .update({
      prd_doc: parsedPrd,
      activity_logs: nextLogs,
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
    .select("wireframes, activity_logs")
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  const list = (Array.isArray(data?.wireframes) ? data.wireframes : []) as WireframeCard[];
  const target = list.find((wf) => wf.id === wireframeId);
  const next = list.map((wf) => (wf.id === wireframeId ? { ...wf, status } : wf));
  const nextLogs = appendLog(
    data?.activity_logs,
    "founder",
    status === "confirmed" ? "wireframe.storyboard_confirm" : "wireframe.storyboard_reject",
    `와이어프레임 '${target?.screen_name ?? wireframeId}' 화면을 ${status === "confirmed" ? "확정" : "수정 필요로 표시"}했습니다.`,
    status === "confirmed"
  );

  const { error } = await supabase
    .from("project_blueprints")
    .update({
      wireframes: next,
      activity_logs: nextLogs,
      updated_at: new Date().toISOString(),
    })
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
    .select("ai_reviews, prd_doc, activity_logs")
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

  const nextLogs = appendLog(
    data?.activity_logs,
    "founder",
    decision === "approved" ? "review.approved" : "review.discarded",
    `AI 기획 검토(${target.perspective.toUpperCase()} · ${target.title})를 ${decision === "approved" ? "승인해 PRD에 반영" : "무시"}했습니다.`,
    decision === "approved"
  );

  const { error } = await supabase
    .from("project_blueprints")
    .update({
      ai_reviews: nextReviews,
      prd_doc: nextPrd,
      activity_logs: nextLogs,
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

export async function requestCopilotProposalAction(
  blueprintId: string,
  _prev: StudioActionState,
  form: FormData
): Promise<StudioActionState> {
  if (!isSupabaseConfigured()) return { error: "데이터베이스 연결이 준비되지 않았습니다." };
  if (!UUID_RE.test(blueprintId)) return { error: "올바른 기획안이 아닙니다." };

  const instruction = String(form.get("instruction") ?? "").trim();
  if (instruction.length < 4 || instruction.length > 400) {
    return { error: "수정하거나 추가할 내용을 4자 이상 400자 이하로 적어 주세요." };
  }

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

  const bp: StoredBlueprint = {
    ...(data as StoredBlueprint),
    total_amount: Number(data.total_amount),
  };

  const generated = await generateCopilotProposal(bp, instruction);
  if (!generated.ok) {
    return {
      error:
        generated.reason === "not_ready"
          ? "AI 코파일럿 키가 설정되지 않았습니다."
          : "AI 변경 제안을 만들지 못했어요. 요청을 조금 더 구체적으로 적어 다시 시도해 주세요.",
    };
  }

  const prevProposals = (Array.isArray(data.pending_proposals) ? data.pending_proposals : []) as PendingProposal[];
  const nextProposals = [generated.value, ...prevProposals].slice(0, 20);
  const nextLogs = appendLog(
    data.activity_logs,
    "ai",
    "copilot.proposal_created",
    `AI PM 코파일럿이 '${generated.value.title}' 변경 제안을 생성했습니다 (승인 대기).`
  );

  const { error } = await supabase
    .from("project_blueprints")
    .update({
      pending_proposals: nextProposals,
      activity_logs: nextLogs,
      updated_at: new Date().toISOString(),
    })
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null);

  if (error) return { error: "AI 변경 제안을 저장하지 못했어요." };

  revalidatePath(`/studio/${blueprintId}`);
  return {
    success: "AI 변경 제안을 만들었어요. 아래에서 확인하고 승인하면 기획서에 안전하게 반영돼요.",
    proposal: generated.value,
  };
}

export async function resolveCopilotProposalAction(
  blueprintId: string,
  proposalId: string,
  decision: "approved" | "rejected"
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

  const proposals = (Array.isArray(data.pending_proposals) ? data.pending_proposals : []) as PendingProposal[];
  const target = proposals.find((p) => p.id === proposalId);
  if (!target) return { error: "제안 항목을 찾지 못했어요." };

  const nextProposals = proposals.map((p) => (p.id === proposalId ? { ...p, status: decision } : p));
  let nextFeatures = (Array.isArray(data.features) ? data.features : []) as BlueprintFeature[];
  let nextPrd = (data.prd_doc && typeof data.prd_doc === "object" ? data.prd_doc : {}) as Partial<PrdDoc>;
  let nextWireframes = (Array.isArray(data.wireframes) ? data.wireframes : []) as WireframeCard[];

  if (decision === "approved") {
    if (target.target_type === "prd_note" && target.prd_note) {
      const prevNotes = Array.isArray(nextPrd.approved_notes) ? nextPrd.approved_notes : [];
      const note = `[코파일럿 · ${target.title}] ${target.prd_note}`;
      nextPrd = { ...nextPrd, approved_notes: prevNotes.includes(note) ? prevNotes : [...prevNotes, note] };
    } else if (target.target_type === "feature_add" && target.feature) {
      nextFeatures = [...nextFeatures, target.feature].slice(0, 12);
    } else if (target.target_type === "feature_priority" && target.target_feature_id && target.new_priority) {
      nextFeatures = nextFeatures.map((f) =>
        f.id === target.target_feature_id ? { ...f, priority: target.new_priority! } : f
      );
    } else if (target.target_type === "wireframe_add" && target.wireframe) {
      nextWireframes = [...nextWireframes, target.wireframe].slice(0, 10);
    }
  }

  const { totalAmount, totalDays } = summarizeBlueprint(nextFeatures);
  const nextLogs = appendLog(
    data.activity_logs,
    "founder",
    decision === "approved" ? "copilot.proposal_approved" : "copilot.proposal_rejected",
    `AI 코파일럿 제안 '${target.title}'을(를) ${decision === "approved" ? "승인해 기획서에 반영" : "거절"}했습니다.`,
    decision === "approved"
  );

  const { error } = await supabase
    .from("project_blueprints")
    .update({
      pending_proposals: nextProposals,
      features: nextFeatures,
      prd_doc: nextPrd,
      wireframes: nextWireframes,
      total_amount: totalAmount,
      estimated_days: totalDays,
      activity_logs: nextLogs,
      updated_at: new Date().toISOString(),
    })
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null);

  if (error) return { error: "제안 결정을 저장하지 못했어요." };
  revalidatePath(`/studio/${blueprintId}`);
  return {
    success:
      decision === "approved"
        ? `'${target.title}' 제안을 승인해 기획서에 반영했어요.`
        : "해당 AI 제안을 거절했어요.",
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

  const nextLogs = appendLog(
    data.activity_logs,
    "ai",
    "blueprint.enriched",
    "AI가 기존 기획안에 PRD · 유저플로우 · 와이어프레임 · 5대 관점 검토를 자동 보강했습니다."
  );

  const { error } = await supabase
    .from("project_blueprints")
    .update({
      prd_doc: enriched.value.prd_doc,
      user_flows: enriched.value.user_flows,
      wireframes: enriched.value.wireframes,
      ai_reviews: enriched.value.ai_reviews,
      activity_logs: nextLogs,
      updated_at: new Date().toISOString(),
    })
    .eq("id", blueprintId)
    .eq("author_id", user.id)
    .is("deleted_at", null);

  if (error) return { error: "보강 결과를 저장하지 못했어요." };
  revalidatePath(`/studio/${blueprintId}`);
  return { success: "PRD · 유저플로우 · 와이어프레임 · 5대 관점 AI 검토를 생성했어요." };
}
