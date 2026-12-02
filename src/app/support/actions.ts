"use server";

import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";

export type SupportState = { message: string; ok?: boolean } | null;

export async function sendSupportMessage(_state: SupportState, formData: FormData): Promise<SupportState> {
  if (!isSupabaseConfigured()) return { message: "Supabase 연결 정보가 아직 없습니다." };

  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const body = String(formData.get("body") ?? "").trim();

  if (name.length < 1 || name.length > 40) return { message: "이름은 1자 이상 40자 이하로 적어 주세요." };
  if (!email.includes("@") || email.length > 200) return { message: "이메일 형식을 확인해 주세요." };
  if (body.length < 1 || body.length > 2000) return { message: "문의 내용은 1자 이상 2000자 이하로 적어 주세요." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { error } = await supabase.from("support_messages").insert({
    name,
    email,
    body,
    user_id: user?.id ?? null,
  });

  if (error) {
    return { message: "문의를 남기지 못했습니다. 고객센터 표가 아직 없으면 1번 SQL 0102를 먼저 실행해야 합니다." };
  }
  return { ok: true, message: "문의를 남겼습니다. 확인하는 대로 이메일로 답합니다." };
}
