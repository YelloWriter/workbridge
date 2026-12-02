import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { SupportForm } from "@/app/support/support-form";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";

export const metadata: Metadata = { title: "고객센터 · WorkBridge" };

export default function SupportPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">고객센터를 준비하고 있습니다.</p>}>
      <SupportContent />
    </Suspense>
  );
}

async function SupportContent() {
  await connection();
  let defaultName = "";
  let defaultEmail = "";
  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    defaultEmail = user?.email ?? "";
    if (user) {
      const { data } = await supabase.from("profiles").select("name").eq("id", user.id).maybeSingle();
      defaultName = typeof data?.name === "string" ? data.name : "";
    }
  }

  return (
    <main className="wb-page py-14">
      <p className="text-sm font-medium text-wb-accent">고객센터</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-wb-ink">문의 남기기</h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-wb-muted">
        로그인하지 않아도 남길 수 있습니다. 로그인한 경우에는 이름과 이메일을 미리 채워 둡니다. 적은 글은 팀에 보관되고, 화면에는 다시 목록으로 보이지 않습니다.
      </p>
      <SupportForm defaultName={defaultName} defaultEmail={defaultEmail} />
    </main>
  );
}
