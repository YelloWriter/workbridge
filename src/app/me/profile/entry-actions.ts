"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export async function addProfileEntry(formData: FormData) {
  const kind = String(formData.get("kind") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const detail = String(formData.get("detail") ?? "").trim();
  const yearText = String(formData.get("year") ?? "").trim();
  if (!["education", "certificate", "award", "portfolio"].includes(kind) || title.length < 1 || title.length > 80) {
    return { error: "종류와 제목을 확인해 주세요." };
  }
  const year = yearText ? Number(yearText) : null;
  if (yearText && (!Number.isInteger(year) || year! < 1950 || year! > 2100)) return { error: "연도는 1950년부터 2100년까지입니다." };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { error: "로그인이 필요합니다." };
  const { error } = await supabase.from("profile_entries").insert({
    user_id: user.id,
    kind,
    title,
    detail: detail || null,
    year,
  });
  if (error) return { error: "저장하지 못했습니다. 0101 SQL을 실행했는지 확인해 주세요." };
  revalidatePath("/me/profile");
  revalidatePath(`/users/${user.id}`);
  return { error: null };
}

export async function hideProfileEntry(id: string) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return;
  await supabase.from("profile_entries").update({ deleted_at: new Date().toISOString() }).eq("id", id).eq("user_id", user.id);
  revalidatePath("/me/profile");
  revalidatePath(`/users/${user.id}`);
}
