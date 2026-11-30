import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";

export default function RequestsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center">지원 요청을 준비하고 있습니다.</p>}>
      <Requests />
    </Suspense>
  );
}

async function Requests() {
  await connection();
  if (!isSupabaseConfigured()) return <p className="mx-auto max-w-xl p-8">데이터베이스가 연결되지 않았습니다.</p>;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return <p className="mx-auto max-w-xl p-8">로그인한 뒤 다시 열어 주세요.</p>;
  const { data, error } = await supabase.from("application_requests").select("id, project_id, message, created_at").eq("freelancer_id", user.id).is("deleted_at", null).order("created_at", { ascending: false });
  if (error) return <p className="mx-auto max-w-xl p-8">지원 요청을 불러오지 못했습니다. 0304 SQL을 실행해 주세요.</p>;
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-12">
      <h1 className="text-2xl font-semibold">지원 요청</h1>
      <ul className="mt-6 space-y-3">
        {(data ?? []).length === 0 && <li className="text-sm text-slate-500">도착한 요청이 없습니다.</li>}
        {(data ?? []).map((row) => (
          <li key={row.id} className="rounded-lg border border-slate-200 p-4 text-sm">
            <p>{row.message}</p>
            <Link href={`/projects/${row.project_id}/apply`} className="mt-2 inline-block underline">이 프로젝트에 지원하기</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
