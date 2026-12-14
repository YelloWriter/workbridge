import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { AccountForms } from "@/app/me/account/account-forms";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { DetailCardSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "계정 설정 · WorkBridge" };

export default function AccountPage() {
  return (
    <Suspense fallback={<main className="wb-page py-14"><DetailCardSkeleton /></main>}>
      <AccountContent />
    </Suspense>
  );
}

async function AccountContent() {
  await connection();
  if (!isSupabaseConfigured()) {
    return <p className="wb-page py-14">Supabase 연결 정보가 아직 없습니다.</p>;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/me/account");

  const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
  const initialConsent = {
    marketing: meta.marketing_consent !== false,
    email: meta.email_consent !== false,
    sms: meta.sms_consent !== false,
    night: Boolean(meta.night_consent),
  };

  return (
    <main className="mx-auto w-full max-w-3xl px-5 py-12 sm:py-16">
      <p className="text-xs font-bold text-wb-coral">WorkBridge · 계정 설정</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-wb-ink">계정 · 보안 · 알림 설정</h1>
      <p className="mt-2 text-sm text-wb-muted">
        비밀번호와 이메일, 마케팅·이메일·SMS 알림 수신 동의를 한 곳에서 편하게 관리할 수 있어요.
      </p>
      <AccountForms
        email={user.email ?? ""}
        lastSignInAt={user.last_sign_in_at ?? null}
        initialConsent={initialConsent}
      />
    </main>
  );
}
