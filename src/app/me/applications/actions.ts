"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { rpcError, uuidPattern, type ApplyState } from "@/components/applications/model";

function known(message: string) {
  if (message.includes("APPLICATION_LOCKED")) return "검토 중인 지원서만 수정하거나 철회할 수 있습니다.";
  if (message.includes("USE_CANCEL")) return "서명이 끝난 계약은 합의 포기가 아니라 거래 취소로 끝냅니다.";
  if (message.includes("NOT_THE_FREELANCER")) return "선정된 프리랜서만 합의를 포기할 수 있습니다.";
  return rpcError(message);
}

export async function updateMyApplication(applicationId: string, _prev: ApplyState, form: FormData): Promise<ApplyState> {
  const values = {
    coverLetter: String(form.get("cover_letter") ?? "").slice(0, 5000),
    amount: String(form.get("proposed_amount") ?? ""),
    days: String(form.get("proposed_days") ?? ""),
  };
  if (!uuidPattern.test(applicationId)) return { error: "올바른 지원서가 아닙니다.", values };
  const coverLetter = values.coverLetter.trim();
  const amount = Number(values.amount);
  const days = Number(values.days);
  if (!coverLetter || coverLetter.length > 5000 || !Number.isSafeInteger(amount) || amount < 1 || amount > 999999999999
    || !Number.isInteger(days) || days < 1 || days > 3650) {
    return { error: "자기소개는 1~5,000자, 금액은 1원 이상 정수, 기간은 1~3,650일로 입력해 주세요.", values };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_my_application", {
    p_application_id: applicationId,
    p_cover_letter: coverLetter,
    p_proposed_amount: amount,
    p_proposed_days: days,
  });
  if (error) return { error: known(error.message), values };
  revalidatePath("/me/applications");
  revalidatePath("/notifications");
  return { success: "지원서를 수정했습니다.", values };
}

export async function withdrawMyApplication(applicationId: string) {
  if (!uuidPattern.test(applicationId)) return { error: "올바른 지원서가 아닙니다." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("withdraw_my_application", { p_application_id: applicationId });
  if (error) return { error: known(error.message) };
  revalidatePath("/me/applications");
  revalidatePath("/notifications");
  return { error: null };
}

export async function giveUpSelection(applicationId: string) {
  if (!uuidPattern.test(applicationId)) return { error: "올바른 지원서가 아닙니다." };
  const supabase = await createClient();
  const { error } = await supabase.rpc("give_up_selection", { p_application_id: applicationId });
  if (error) return { error: known(error.message) };
  revalidatePath("/me/applications");
  revalidatePath("/contracts");
  revalidatePath("/notifications");
  return { error: null };
}
