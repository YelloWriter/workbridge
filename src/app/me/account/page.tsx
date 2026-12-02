import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { AccountForms } from "@/app/me/account/account-forms";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";

export const metadata: Metadata = { title: "계정 · WorkBridge" };

export default function AccountPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">계정을 준비하고 있습니다.</p>}>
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

  return (
    <main className="wb-page py-14">
      <p className="text-sm font-medium text-wb-accent">계정</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-wb-ink">이메일과 탈퇴</h1>
      <AccountForms email={user.email ?? ""} />
    </main>
  );
}
