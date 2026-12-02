"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";

export type AccountState = { message: string; ok?: boolean } | null;

export async function changeEmail(_state: AccountState, formData: FormData): Promise<AccountState> {
  if (!isSupabaseConfigured()) return { message: "Supabase 연결 정보가 아직 없습니다." };

  const email = String(formData.get("email") ?? "").trim();
  if (!email.includes("@") || email.length > 200) return { message: "이메일 형식을 확인해 주세요." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/me/account");
  if (user.email?.toLowerCase() === email.toLowerCase()) return { message: "지금 쓰는 이메일과 같습니다." };

  const { error } = await supabase.auth.updateUser({ email });
  if (error) {
    const text = error.message.toLowerCase();
    if (text.includes("already") || text.includes("registered")) {
      return { message: "이미 가입된 이메일입니다." };
    }
    return { message: "이메일을 바꾸지 못했습니다. 주소를 다시 확인해 주세요." };
  }
  return { ok: true, message: "확인 메일을 보냈습니다. 메일 속 링크를 누르면 이메일이 바뀝니다." };
}

export async function withdrawAccount(_state: AccountState, formData: FormData): Promise<AccountState> {
  if (!isSupabaseConfigured()) return { message: "Supabase 연결 정보가 아직 없습니다." };

  const confirm = String(formData.get("confirm") ?? "").trim();
  if (confirm !== "탈퇴") return { message: "탈퇴하려면 칸에 탈퇴 라고 적어 주세요." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/me/account");

  const { error } = await supabase.from("profiles").update({ deleted_at: new Date().toISOString() }).eq("id", user.id);
  if (error) return { message: "탈퇴 처리에 실패했습니다. 잠시 뒤에 다시 해 주세요." };

  await supabase.auth.signOut();
  redirect("/");
}
