"use server";

import { revalidatePath } from "next/cache";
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

export async function changePassword(_state: AccountState, formData: FormData): Promise<AccountState> {
  if (!isSupabaseConfigured()) return { message: "Supabase 연결 정보가 아직 없습니다." };

  const nextPassword = String(formData.get("password") ?? "");
  const confirmPassword = String(formData.get("password_confirm") ?? "");

  if (nextPassword.length < 8) {
    return { message: "비밀번호는 영문·숫자·특수문자를 포함해 8자 이상으로 입력해 주세요." };
  }
  if (nextPassword !== confirmPassword) {
    return { message: "새 비밀번호와 비밀번호 확인이 일치하지 않습니다." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/me/account");

  const { error } = await supabase.auth.updateUser({ password: nextPassword });
  if (error) {
    return { message: "비밀번호를 변경하지 못했습니다. 이전과 다른 비밀번호로 다시 시도해 주세요." };
  }
  return { ok: true, message: "비밀번호가 안전하게 변경되었습니다." };
}

export async function updateNotificationConsent(
  _state: AccountState,
  formData: FormData
): Promise<AccountState> {
  if (!isSupabaseConfigured()) return { message: "Supabase 연결 정보가 아직 없습니다." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/me/account");

  const preferences = {
    marketing_consent: formData.get("marketing_consent") === "on",
    email_consent: formData.get("email_consent") === "on",
    sms_consent: formData.get("sms_consent") === "on",
    night_consent: formData.get("night_consent") === "on",
    consent_updated_at: new Date().toISOString(),
  };

  const { error } = await supabase.auth.updateUser({
    data: {
      ...(user.user_metadata ?? {}),
      ...preferences,
    },
  });

  if (error) {
    return { message: "알림·마케팅 수신 설정을 저장하지 못했습니다." };
  }

  revalidatePath("/me/account");
  return { ok: true, message: "알림 및 마케팅 수신 동의 설정이 저장되었습니다." };
}

export async function signOutAllDevices() {
  if (!isSupabaseConfigured()) redirect("/login");
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "global" });
  redirect("/login");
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
