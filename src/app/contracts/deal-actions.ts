"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

function known(message: string, fallback: string) {
  const map: Record<string, string> = {
    INVALID_INPUT: "기간은 1~365일, 이유는 1~500자로 적어 주세요.",
    EXTENSION_PENDING: "이미 답변을 기다리는 연장 요청이 있습니다.",
    EXTENSION_NOT_PENDING: "이미 처리된 연장 요청입니다.",
    EXTENSION_CLOSED: "작업이 끝난 뒤에는 기간 연장을 승인할 수 없습니다.",
    PROJECT_NOT_IN_PROGRESS: "작업 중인 계약만 기간을 늘릴 수 있습니다.",
    FREELANCER_REQUIRED: "작업을 맡은 프리랜서만 연장을 요청할 수 있습니다.",
    CLIENT_REQUIRED: "의뢰인만 할 수 있습니다.",
    NOT_CONTRACT_PARTY: "이 계약의 당사자만 해지할 수 있습니다.",
    CONTRACT_ALREADY_SIGNED: "계약 체결 이후에는 취소할 수 없습니다. 정상 완료 또는 환불 흐름을 이용해 주세요.",
    CONTRACT_NOT_SIGNED: "체결된 미결제 계약만 해지할 수 있습니다.",
    ALREADY_ESCROWED: "이미 결제가 완료된 계약은 미결제 해지 대신 환불 흐름을 이용해 주세요.",
    DEAL_ALREADY_DONE: "완료된 거래는 취소할 수 없습니다.",
    ALREADY_PAID_OUT: "정산이 끝난 거래는 취소할 수 없습니다.",
    PROJECT_NOT_FOUND: "프로젝트를 찾을 수 없습니다.",
    CONTRACT_NOT_FOUND: "계약을 찾을 수 없습니다.",
  };
  const code = Object.keys(map).find((item) => message.includes(item));
  if (message.includes("0602") || message.includes("terminate_unpaid_contract")) {
    return "미결제 계약 해지 기능을 쓰려면 0602 SQL을 한 번 실행해야 합니다.";
  }
  if (message.includes("0600") || message.includes("contract_extensions") || message.includes("Could not find the function")) {
    return "거래 기능을 쓰려면 0600·0602 SQL을 실행해야 합니다.";
  }
  return code ? map[code] : fallback;
}

export type ExtensionState = { error?: string; ok?: boolean };

export async function requestExtension(contractId: string, _prev: ExtensionState, form: FormData): Promise<ExtensionState> {
  const days = Number(form.get("extra_days"));
  const reason = String(form.get("reason") ?? "").trim();
  const supabase = await createClient();
  const { error } = await supabase.rpc("request_contract_extension", {
    p_contract_id: contractId,
    p_extra_days: days,
    p_reason: reason,
  });
  if (error) return { error: known(error.message, "연장 요청을 저장하지 못했습니다.") };
  revalidatePath(`/contracts/${contractId}`);
  revalidatePath("/notifications");
  return { ok: true };
}

export async function decideExtension(extensionId: string, approve: boolean) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("decide_contract_extension", {
    p_extension_id: extensionId,
    p_approve: approve,
  });
  revalidatePath("/contracts");
  revalidatePath("/notifications");
  return { error: error ? known(error.message, "연장 요청을 처리하지 못했습니다.") : null };
}

export async function cancelDeal(projectId: string, _prev: { error?: string; message?: string }, _form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_deal", { p_project_id: projectId });
  if (error) return { error: known(error.message, "거래를 취소하지 못했습니다.") };
  revalidatePath("/projects");
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/me/projects");
  revalidatePath("/me/applications");
  revalidatePath("/contracts");
  revalidatePath("/payments/history");
  revalidatePath("/notifications");
  return { message: "프로젝트를 취소했습니다." };
}

export async function terminateUnpaidContract(
  contractId: string,
  _prev: { error?: string; message?: string },
  _form: FormData
) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("terminate_unpaid_contract", { p_contract_id: contractId });
  if (error) return { error: known(error.message, "미결제 계약을 해지하지 못했습니다.") };
  revalidatePath("/projects");
  revalidatePath("/me/projects");
  revalidatePath("/me/applications");
  revalidatePath("/contracts");
  revalidatePath(`/contracts/${contractId}`);
  revalidatePath(`/payments/${contractId}`);
  revalidatePath("/payments/history");
  revalidatePath("/notifications");
  return { message: "미결제 계약을 해지하고 프로젝트를 취소 상태로 종료했습니다." };
}
