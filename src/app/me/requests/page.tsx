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
  const { data, error } = await supabase.from("application_requests").select("id, project_id, client_id, message, created_at").eq("freelancer_id", user.id).is("deleted_at", null).order("created_at", { ascending: false });
  if (error) return <p className="mx-auto max-w-xl p-8">지원 요청을 불러오지 못했습니다. 0304 SQL을 실행해 주세요.</p>;
  const rows = data ?? [];
  const projectIds = [...new Set(rows.map((row) => row.project_id))];
  const clientIds = [...new Set(rows.map((row) => row.client_id))];
  const [{ data: projects }, { data: clients }] = await Promise.all([
    projectIds.length ? supabase.from("projects").select("id, title").in("id", projectIds) : Promise.resolve({ data: [] }),
    clientIds.length ? supabase.from("profiles").select("id, company_name, name").in("id", clientIds) : Promise.resolve({ data: [] }),
  ]);
  const titles = new Map((projects ?? []).map((project) => [project.id, project.title as string]));
  const senders = new Map((clients ?? []).map((client) => [client.id, (client.company_name as string | null)?.trim() || (client.name as string | null)?.trim() || "창업가"]));
  return (
    <main className="mx-auto w-full max-w-xl px-4 py-12">
      <p className="text-sm font-semibold text-teal-700">WorkBridge</p>
      <h1 className="mt-2 text-2xl font-semibold">받은 지원 요청</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">어느 프로젝트에서 누가 지원을 요청했는지 요청 글 위에 표시합니다.</p>
      <ul className="mt-6 space-y-3">
        {rows.length === 0 && <li className="text-sm text-slate-500">도착한 요청이 없습니다.</li>}
        {rows.map((row) => (
          <li key={row.id} className="rounded-lg border border-slate-200 p-4 text-sm">
            <p className="text-base font-semibold text-slate-900">{titles.get(row.project_id) || "프로젝트"}</p>
            <p className="mt-1 text-slate-600">보낸 창업가 {senders.get(row.client_id) || "창업가"}</p>
            <p className="mt-3 whitespace-pre-wrap leading-6">{row.message}</p>
            <Link href={`/projects/${row.project_id}/apply`} className="mt-3 inline-flex rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-900">이 프로젝트에 지원하기</Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
