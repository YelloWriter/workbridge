"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

function message(error: { message: string } | null, fallback: string) {
  if (!error) return null;
  const known: Record<string, string> = {
    CONTRACT_NOT_SIGNED: "서명이 끝난 계약만 결제할 수 있습니다.",
    PROJECT_NOT_READY_FOR_PAYMENT: "프로젝트가 계약 대기 상태가 아닙니다.",
    PAYMENT_ALREADY_EXISTS: "이미 진행 중인 결제가 있습니다.",
    CLIENT_REQUIRED: "의뢰인만 할 수 있습니다.",
    FREELANCER_REQUIRED: "프리랜서만 작업 완료를 보고할 수 있습니다.",
    ESCROW_REQUIRED: "보관 중인 결제만 처리할 수 있습니다.",
    PAYMENT_NOT_FOUND: "결제 정보를 찾을 수 없습니다.",
    CONTRACT_NOT_FOUND: "연결된 계약을 찾을 수 없습니다.",
    DEAL_ALREADY_DONE: "이미 완료·정산된 거래는 환불할 수 없습니다.",
    PROJECT_NOT_IN_PROGRESS: "작업 중인 프로젝트만 작업 완료를 보고할 수 있습니다.",
    PROJECT_NOT_DELIVERED: "완료 승인 대기 상태에서만 완료 승인할 수 있습니다.",
  };
  const code = Object.keys(known).find((item) => error.message.includes(item));
  return code ? known[code] : fallback;
}

export async function startPayment(contractId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("start_payment", { p_contract_id: contractId });
  if (error) return { error: message(error, "결제를 시작하지 못했습니다. 계약 표가 있는지 확인해 주세요.") };
  revalidatePath(`/payments/${contractId}`);
  return { error: null };
}

function revalidateDelivery(contractId: string) {
  revalidatePath(`/payments/${contractId}`);
  revalidatePath(`/contracts/${contractId}`);
  revalidatePath("/contracts");
  revalidatePath("/me/applications");
}

export async function requestDelivery(contractId: string, detail?: { link: string; memo: string }) {
  const supabase = await createClient();
  const link = detail?.link.trim() ?? "";
  const memo = detail?.memo.trim() ?? "";
  if (detail) {
    if (!/^https?:\/\/\S+$/i.test(link) || link.length > 500) {
      return { error: "결과물 링크는 http 또는 https로 시작하는 주소로 적어 주세요.", detailSaved: false };
    }
    if (memo.length < 1 || memo.length > 1000) {
      return { error: "결과물에 대한 메모를 1자 이상 1,000자 이하로 적어 주세요.", detailSaved: false };
    }
    const extended = await supabase.rpc("request_delivery", {
      p_contract_id: contractId,
      p_result_link: link,
      p_result_memo: memo,
    });
    if (!extended.error) {
      revalidateDelivery(contractId);
      return { error: null, detailSaved: true };
    }
    const missing = extended.error.code === "PGRST202" || /Could not find the function|schema cache/i.test(extended.error.message);
    if (!missing) return { error: message(extended.error, "작업 완료 보고를 저장하지 못했습니다."), detailSaved: false };
  }
  const { error } = await supabase.rpc("request_delivery", { p_contract_id: contractId });
  if (error) return { error: message(error, "작업 완료 보고를 저장하지 못했습니다."), detailSaved: false };
  revalidateDelivery(contractId);
  return { error: null, detailSaved: false };
}

export async function approveDelivery(contractId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("approve_delivery", { p_contract_id: contractId });
  if (error) return { error: message(error, "완료 승인을 저장하지 못했습니다.") };
  revalidatePath(`/payments/${contractId}`);
  revalidatePath("/reviews/new/" + contractId);
  return { error: null };
}

export async function requestRefund(paymentId: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("request_refund", { p_payment_id: paymentId });
  if (error) return { error: message(error, "환불을 요청하지 못했습니다. 0503·0602 SQL이 있는지 확인해 주세요.") };
  revalidatePath("/projects");
  revalidatePath("/me/projects");
  revalidatePath("/me/applications");
  revalidatePath("/contracts");
  revalidatePath("/payments/history");
  revalidatePath("/payments/refund");
  revalidatePath("/notifications");
  return { error: null };
}

export async function requestTaxInvoice(_state: { message: string; ok: boolean } | null, formData: FormData) {
  const supabase = await createClient();
  const paymentId = String(formData.get("payment_id") ?? "");
  const businessName = String(formData.get("business_name") ?? "");
  const email = String(formData.get("email") ?? "");
  const { error } = await supabase.rpc("request_tax_invoice", {
    p_payment_id: paymentId,
    p_business_name: businessName,
    p_email: email,
  });
  if (error) return { ok: false, message: message(error, "세금계산서 신청을 저장하지 못했습니다. 0503 SQL을 확인해 주세요.") ?? "세금계산서 신청을 저장하지 못했습니다." };
  return { ok: true, message: "세금계산서 신청을 남겼습니다." };
}

export async function addPaymentPart(_state: { message: string; ok: boolean } | null, formData: FormData) {
  const supabase = await createClient();
  const paymentId = String(formData.get("payment_id") ?? "");
  const amount = Number(formData.get("amount") ?? 0);
  const note = String(formData.get("note") ?? "");
  const { error } = await supabase.rpc("add_payment_part", {
    p_payment_id: paymentId,
    p_amount: amount,
    p_note: note,
  });
  if (error) {
    if (error.message.includes("PART_EXCEEDS_PAYOUT")) return { ok: false, message: "정산 금액을 넘는 부분 정산은 적을 수 없습니다." };
    return { ok: false, message: message(error, "부분 정산을 저장하지 못했습니다.") ?? "부분 정산을 저장하지 못했습니다." };
  }
  revalidatePath("/payments/history");
  return { ok: true, message: "부분 정산을 기록했습니다." };
}

export async function markPaymentFailed(orderId: string) {
  const supabase = await createClient();
  await supabase.rpc("mark_payment_failed", { p_order_id: orderId });
  redirect("/payments/fail?saved=1");
}
