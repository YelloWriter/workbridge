"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type WorkspaceActionState = { error?: string; success?: string };

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function friendlyError(message: string, fallback: string) {
  const map: Record<string, string> = {
    AUTH_REQUIRED: "로그인한 뒤 다시 시도해 주세요.",
    CONTRACT_NOT_FOUND: "계약을 찾을 수 없어요.",
    FREELANCER_REQUIRED: "이 계약의 빌더만 등록할 수 있어요.",
    CLIENT_REQUIRED: "이 계약의 창업가만 처리할 수 있어요.",
    NOT_CONTRACT_PARTY: "이 계약의 당사자만 이용할 수 있어요.",
    PROJECT_NOT_ACTIVE: "작업 중 또는 완료 보고 대기 상태에서만 등록할 수 있어요.",
    REPORT_ALREADY_DECIDED: "이미 확인이 완료된 보고예요.",
    NOT_DESIGN_STAGE: "디자인 단계(1단계) 계약에서만 개발자 핸드오프를 진행할 수 있어요.",
    INVALID_INPUT: "입력 내용을 다시 확인해 주세요.",
  };
  const key = Object.keys(map).find((k) => message.includes(k));
  return key ? map[key] : fallback;
}

export async function submitReportAction(
  contractId: string,
  _prev: WorkspaceActionState,
  form: FormData
): Promise<WorkspaceActionState> {
  if (!UUID_RE.test(contractId)) return { error: "올바른 계약이 아니에요." };
  const title = String(form.get("title") ?? "").trim();
  const summary = String(form.get("summary") ?? "").trim();
  const decisionPrompt = String(form.get("decision_prompt") ?? "").trim();
  const rawPaths = String(form.get("attachment_paths") ?? "[]");
  let paths: string[] = [];
  try {
    const parsed = JSON.parse(rawPaths);
    if (Array.isArray(parsed)) paths = parsed.filter((x): x is string => typeof x === "string").slice(0, 3);
  } catch {
    paths = [];
  }

  const supabase = await createClient();
  const { error } = await supabase.rpc("submit_contract_report", {
    p_contract_id: contractId,
    p_title: title,
    p_summary: summary,
    p_decision_prompt: decisionPrompt || null,
    p_attachment_paths: paths,
  });
  if (error) return { error: friendlyError(error.message, "진행 보고를 올리지 못했어요.") };
  revalidatePath(`/contracts/${contractId}/workspace`);
  revalidatePath(`/contracts/${contractId}`);
  revalidatePath("/notifications");
  return { success: "진행 보고를 올렸어요. 창업가가 확인하면 알림이 도착해요." };
}

export async function decideReportAction(
  contractId: string,
  reportId: string,
  confirm: boolean,
  _prev: WorkspaceActionState,
  form: FormData
): Promise<WorkspaceActionState> {
  if (!UUID_RE.test(contractId) || !UUID_RE.test(reportId)) return { error: "올바른 요청이 아니에요." };
  const feedback = String(form.get("feedback") ?? "").trim();
  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_contract_report", {
    p_report_id: reportId,
    p_confirm: confirm,
    p_feedback: feedback || null,
  });
  if (error) return { error: friendlyError(error.message, "확인 결과를 저장하지 못했어요.") };
  revalidatePath(`/contracts/${contractId}/workspace`);
  revalidatePath("/notifications");
  return { success: confirm ? "방향을 확정했어요!" : "보완 요청을 남겼어요." };
}

export async function toggleChecklistAction(contractId: string, itemId: string) {
  if (!UUID_RE.test(contractId) || !UUID_RE.test(itemId)) return { error: "올바른 요청이 아니에요." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("toggle_contract_checklist", { p_item_id: itemId });
  if (error) return { error: friendlyError(error.message, "체크리스트를 업데이트하지 못했어요.") };
  revalidatePath(`/contracts/${contractId}/workspace`);
  revalidatePath(`/contracts/${contractId}`);
  return { error: null };
}

export async function registerDeliverableAction(
  contractId: string,
  payload: { fileName: string; storagePath: string; byteSize: number; note?: string; handoffUrl?: string }
) {
  if (!UUID_RE.test(contractId)) return { error: "올바른 계약이 아니에요." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("register_contract_deliverable", {
    p_contract_id: contractId,
    p_file_name: payload.fileName,
    p_storage_path: payload.storagePath,
    p_byte_size: payload.byteSize,
    p_note: payload.note ?? null,
    p_handoff_url: payload.handoffUrl ?? null,
  });
  if (error) return { error: friendlyError(error.message, "작업물을 등록하지 못했어요.") };
  revalidatePath(`/contracts/${contractId}/workspace`);
  revalidatePath(`/contracts/${contractId}`);
  revalidatePath("/notifications");
  return { error: null };
}

export async function handoffDesignAction(
  contractId: string,
  _prev: WorkspaceActionState,
  form: FormData
): Promise<WorkspaceActionState> {
  if (!UUID_RE.test(contractId)) return { error: "올바른 계약이 아니에요." };
  const handoffUrl = String(form.get("handoff_url") ?? "").trim();
  const handoffNote = String(form.get("handoff_note") ?? "").trim();
  if (handoffUrl.length < 4) return { error: "개발자에게 전달할 디자인 링크(Figma 등)를 입력해 주세요." };

  const supabase = await createClient();
  const { error } = await supabase.rpc("handoff_design_to_development", {
    p_design_contract_id: contractId,
    p_handoff_url: handoffUrl,
    p_handoff_note: handoffNote || null,
  });
  if (error) return { error: friendlyError(error.message, "디자인 확정 및 개발자 전달에 실패했어요.") };
  revalidatePath(`/contracts/${contractId}/workspace`);
  revalidatePath(`/contracts/${contractId}`);
  revalidatePath("/contracts");
  revalidatePath("/me/projects");
  revalidatePath("/notifications");
  return { success: "디자인을 확정하고 개발자 빌더의 체크포인트 보드로 전달했어요!" };
}
