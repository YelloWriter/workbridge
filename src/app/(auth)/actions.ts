"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { serviceClient } from "@/lib/admin";
import { isSupabaseConfigured, pathAfterLogin, safeNext } from "@/lib/supabase/profile";
import { authSiteOrigin } from "@/lib/supabase/site-url";

export type AuthState = { message: string } | null;

async function siteUrl() {
  const headerList = await headers();
  const host = headerList.get("x-forwarded-host") ?? headerList.get("host");
  const proto = headerList.get("x-forwarded-proto") ?? "http";
  return authSiteOrigin({
    configuredUrl: process.env.VERCEL_ENV === "production" ? "https://bildup.site" : process.env.NEXT_PUBLIC_SITE_URL,
    deploymentUrl: process.env.VERCEL_URL,
    productionUrl: process.env.VERCEL_PROJECT_PRODUCTION_URL,
    vercelEnv: process.env.VERCEL_ENV,
    requestOrigin: `${proto}://${host}`,
  });
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function signupMessage(raw: string) {
  const text = raw.toLowerCase();
  if (text.includes("already") || text.includes("registered") || text.includes("exists") || text.includes("duplicate")) {
    return "이미 가입된 이메일입니다. 로그인해 주세요. 구글로 먼저 가입했다면 구글로 로그인해 주세요.";
  }
  if (text.includes("rate limit")) {
    return "가입 요청이 잠시 많습니다. 잠시 뒤 다시 시도해 주세요.";
  }
  if (text.includes("password")) return "비밀번호는 8자 이상이어야 합니다.";
  if (text.includes("email") && text.includes("invalid")) {
    return "이메일 형식을 다시 확인해 주세요. (예: name@gmail.com)";
  }
  return "회원가입 처리 중 오류가 발생했습니다. 잠시 뒤 다시 시도해 주세요.";
}

export async function signUp(_state: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { message: "Supabase 연결 정보가 아직 없습니다." };

  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));

  if (!EMAIL_PATTERN.test(email)) return { message: "올바른 이메일 형식을 입력해 주세요." };
  if (password.length < 8) return { message: "비밀번호는 8자 이상이어야 합니다." };
  if (password !== confirm) return { message: "비밀번호 확인이 비밀번호와 다릅니다." };

  const supabase = await createClient();
  const admin = serviceClient();

  if (admin) {
    const { error: createError } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
    });
    if (createError) return { message: signupMessage(createError.message) };

    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });
    if (signInError) {
      return { message: "가입은 완료되었지만 자동 로그인에 실패했습니다. 로그인 화면에서 다시 시도해 주세요." };
    }
    redirect(await pathAfterLogin(supabase, next));
  }

  const origin = await siteUrl();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });

  if (error) return { message: signupMessage(error.message) };
  if (!data.session) {
    return { message: "가입 메일을 보냈습니다. 메일의 인증 링크를 눌러 가입을 마쳐 주세요." };
  }

  redirect(await pathAfterLogin(supabase, next));
}

export async function signIn(_state: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { message: "Supabase 연결 정보가 아직 없습니다." };

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) return { message: "이메일 또는 비밀번호가 맞지 않습니다." };
  if (await withdrawnAccount(supabase)) {
    await supabase.auth.signOut();
    return { message: "탈퇴한 계정입니다." };
  }
  redirect(await pathAfterLogin(supabase, next));
}

export async function requestPasswordReset(_state: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { message: "Supabase 연결 정보가 아직 없습니다." };

  const email = String(formData.get("email") ?? "").trim();
  if (!email.includes("@")) return { message: "이메일 형식을 확인해 주세요." };

  const origin = await siteUrl();
  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${origin}/auth/callback?next=${encodeURIComponent("/reset-password")}`,
  });

  if (error) {
    const text = error.message.toLowerCase();
    if (text.includes("rate limit")) return { message: "메일을 너무 자주 요청했습니다. 잠시 뒤에 다시 해 주세요." };
    return { message: "재설정 메일을 보내지 못했습니다. 주소를 다시 확인해 주세요." };
  }
  return { message: "입력한 주소로 계정이 있으면 재설정 링크를 보냈습니다. 메일함을 확인해 주세요." };
}

export async function updatePassword(_state: AuthState, formData: FormData): Promise<AuthState> {
  if (!isSupabaseConfigured()) return { message: "Supabase 연결 정보가 아직 없습니다." };

  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirm") ?? "");
  if (password.length < 8) return { message: "비밀번호는 8자 이상이어야 합니다." };
  if (password !== confirm) return { message: "비밀번호 확인이 비밀번호와 다릅니다." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { message: "재설정 링크가 만료되었습니다. 비밀번호 찾기부터 다시 해 주세요." };

  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { message: "비밀번호를 바꾸지 못했습니다. 링크를 다시 받아 주세요." };
  redirect("/");
}

async function withdrawnAccount(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data, error } = await supabase.rpc("profile_is_withdrawn");
  return !error && data === true;
}

export async function signInWithGoogle(formData: FormData) {
  if (!isSupabaseConfigured()) return;
  const next = safeNext(String(formData.get("next") ?? ""));
  const origin = await siteUrl();
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${origin}/auth/callback?next=${encodeURIComponent(next)}` },
  });

  if (error || !data.url) {
    redirect("/login?error=google");
  }
  redirect(data.url);
}

export async function signOut() {
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  redirect("/");
}
