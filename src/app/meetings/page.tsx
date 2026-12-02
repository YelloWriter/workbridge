import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { MeetingForm } from "./meeting-form";

const STATUS_LABEL: Record<string, string> = {
  scheduled: "미팅 예정",
  discussing: "논의 중",
  failed: "계약 불발",
};

export default function MeetingsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center text-slate-500">미팅을 준비하고 있습니다.</p>}>
      <MeetingsContent />
    </Suspense>
  );
}

async function MeetingsContent() {
  await connection();
  if (!isSupabaseConfigured()) {
    return <p className="wb-page py-14">Supabase 연결 정보가 아직 없습니다.</p>;
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/meetings");

  const { data: meetings, error } = await supabase
    .from("meetings")
    .select("id, status, meet_at, note, project_id, created_at")
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  const { data: applications } = await supabase
    .from("applications")
    .select("id, project_id")
    .eq("status", "accepted")
    .is("deleted_at", null)
    .limit(30);

  const projectIds = [...new Set([...(meetings ?? []).map((row) => row.project_id), ...(applications ?? []).map((row) => row.project_id)])];
  const { data: projects } = projectIds.length
    ? await supabase.from("projects").select("id, title").in("id", projectIds)
    : { data: [] };
  const titles = new Map((projects ?? []).map((project) => [project.id, project.title as string]));

  return (
    <main className="wb-page py-14">
      <h1 className="text-3xl font-semibold">미팅</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
        지원이 수락된 뒤, 서명하기 전에 만날 약속을 적습니다. 예정, 논의 중, 계약 불발만 구분합니다.
      </p>
      {error && <p className="mt-4 text-sm text-red-700">미팅 표가 없으면 0404 SQL을 먼저 실행해 주세요.</p>}
      <ul className="mt-6 space-y-3">
        {(meetings ?? []).length === 0 && <li className="text-sm text-slate-500">아직 적은 미팅이 없습니다.</li>}
        {(meetings ?? []).map((meeting) => (
          <li key={meeting.id} className="rounded-xl border border-slate-200 p-4 text-sm">
            <p className="font-medium">{titles.get(meeting.project_id) ?? "프로젝트"}</p>
            <p className="mt-1">{STATUS_LABEL[meeting.status] ?? meeting.status}</p>
            {meeting.meet_at && <p className="text-slate-500">{new Date(meeting.meet_at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}</p>}
            {meeting.note && <p className="mt-1 whitespace-pre-wrap">{meeting.note}</p>}
          </li>
        ))}
      </ul>
      <MeetingForm
        applications={(applications ?? []).map((row) => ({
          id: row.id,
          label: titles.get(row.project_id) ?? row.id,
        }))}
      />
    </main>
  );
}
