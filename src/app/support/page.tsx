import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { SupportForm } from "@/app/support/support-form";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { DetailCardSkeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = { title: "고객센터 · WorkBridge" };

export default function SupportPage() {
  return (
    <Suspense fallback={<main className="wb-page py-14"><DetailCardSkeleton /></main>}>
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
      <SupportForm defaultName={defaultName} defaultEmail={defaultEmail} />
    </main>
  );
}
