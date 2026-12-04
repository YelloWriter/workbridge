"use server";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { generateUnitEstimate } from "@/components/ai/generate-estimate";
import type { UnitEstimate } from "@/components/ai/estimate-schema";

// 의뢰인 시나리오 2단계(#99): 아직 등록하지 않은 프로젝트 설명으로 참고 견적을 미리 본다.
// 프로젝트가 아직 없으므로 DB 에 저장하지 않고 결과만 돌려준다. 등록 뒤 수정 화면의 분석(actions.ts)은 그대로 저장한다.

export type DraftEstimateResult = { ok: true; value: UnitEstimate } | { ok: false; error: string };

export async function estimateDraft(description: string): Promise<DraftEstimateResult> {
  const text = typeof description === "string" ? description.trim().slice(0, 5000) : "";
  if (text.length < 10) return { ok: false, error: "프로젝트 설명을 10자 이상 적어야 분석할 수 있어요." };
  if (!isSupabaseConfigured()) return { ok: false, error: "미리 보기에서는 분석하지 않아요." };

  // AI 키를 아무나 쓰지 못하게, 로그인한 의뢰인만 분석한다.
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { ok: false, error: "로그인한 뒤 다시 시도해 주세요." };
  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (profile?.role !== "client") return { ok: false, error: "의뢰인 계정에서만 분석할 수 있어요." };

  const generated = await generateUnitEstimate(text);
  if (generated.ok) return { ok: true, value: generated.value };
  if (generated.reason === "short") return { ok: false, error: "프로젝트 설명을 10자 이상 적어야 분석할 수 있어요." };
  if (generated.reason === "not_ready") return { ok: false, error: "AI 연결이 준비되지 않았어요. 잠시 후 다시 시도해 주세요." };
  return { ok: false, error: "견적을 만들지 못했어요. 다시 시도해 주세요." };
}
