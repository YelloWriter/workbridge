"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin, serviceClient } from "@/lib/admin";
import { adminTable, parseRowId, type AdminField } from "@/lib/admin-tables";
import { calmSaveError } from "./view";

export type AdminState = { message?: string; ok?: boolean };

function asValue(field: AdminField, raw: FormDataEntryValue | null) {
  const text = typeof raw === "string" ? raw.trim() : "";
  if (field.kind === "readonly") return undefined;
  if (field.array) return text ? text.split(",").map((item) => item.trim()).filter(Boolean) : [];
  if (!text) return null;
  if (field.kind === "number") return Number(text);
  if (field.key === "items") {
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }
  return text;
}

export async function saveAdminRow(_state: AdminState, formData: FormData): Promise<AdminState> {
  const gate = await requireAdmin();
  if (!gate.user) redirect("/login?next=/admin");
  if (!gate.allowed) return { message: "관리자 계정이 아닙니다." };
  const table = adminTable(String(formData.get("table") ?? ""));
  if (!table) return { message: "없는 표입니다." };
  const id = parseRowId(table, String(formData.get("id") ?? ""));
  if (!id) return { message: "없는 항목입니다." };
  const admin = serviceClient();
  if (!admin) return { message: "서버 연결 정보가 없습니다." };

  const payload: Record<string, unknown> = {};
  for (const field of table.fields) {
    const value = asValue(field, formData.get(field.key));
    if (value !== undefined) payload[field.key] = value;
  }
  if (table.key === "applications") {
    if (payload.status === "rejected" && !payload.reject_reason) payload.reject_reason = "manual";
    if (payload.status !== "rejected") payload.reject_reason = null;
  }
  if (table.key === "payments" && typeof payload.amount === "number") {
    payload.fee_amount = Math.floor((payload.amount * 10) / 100);
    payload.payout_amount = payload.amount - Number(payload.fee_amount);
  }
  if (table.key === "notifications" && typeof payload.link === "string" && payload.link !== "") {
    if (!payload.link.startsWith("/") || payload.link.startsWith("//")) {
      return { message: "링크는 /로 시작하는 우리 화면 주소만 저장할 수 있습니다." };
    }
  }

  let query = admin.from(table.key).update(payload);
  for (const [key, value] of Object.entries(id)) query = query.eq(key, value);
  const { error } = await query;
  if (error) {
    if (error.message.includes("profiles_role_check")) {
      return { message: "역할 admin은 0104 SQL을 실행한 뒤에 저장할 수 있습니다. 지금은 비어 있음, 의뢰인, 프리랜서만 됩니다." };
    }
    return { message: calmSaveError(error.message) };
  }
  revalidatePath(`/admin/tables/${table.key}`);
  return { ok: true, message: "저장했습니다." };
}

export async function deleteAdminRow(formData: FormData) {
  const gate = await requireAdmin();
  if (!gate.user) redirect("/login?next=/admin");
  if (!gate.allowed) redirect("/admin");
  const table = adminTable(String(formData.get("table") ?? ""));
  const id = table ? parseRowId(table, String(formData.get("id") ?? "")) : null;
  const restore = formData.get("restore") === "1";
  if (!table || !id) redirect("/admin");
  const admin = serviceClient();
  if (!admin) redirect("/admin");
  let query = table.softDelete
    ? admin.from(table.key).update({ deleted_at: restore ? null : new Date().toISOString() })
    : admin.from(table.key).delete();
  for (const [key, value] of Object.entries(id)) query = query.eq(key, value);
  await query;
  revalidatePath(`/admin/tables/${table.key}`);
  redirect(`/admin/tables/${table.key}`);
}
