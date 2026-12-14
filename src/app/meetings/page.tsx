import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { CalendarClock } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { ListRowsSkeleton } from "@/components/ui/skeleton";
import { MeetingForm } from "./meeting-form";

const STATUS_LABEL: Record<string, string> = {
  scheduled: "미팅 예정",
  discussing: "논의 중",
  failed: "계약 불발",
};

export default function MeetingsPage() {
  return (
    <Suspense fallback={<main className="wb-page py-14"><ListRowsSkeleton count={3} /></main>}>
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

  const acceptedApplications = (applications ?? []).map((row) => ({
    id: row.id,
    label: titles.get(row.project_id) ?? row.id,
  }));

  return (
    <main className="wb-page py-14">
      <h1 className="text-3xl font-bold tracking-tight text-wb-ink">미팅</h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-wb-muted">
        지원이 수락된 뒤, 서명하기 전에 만날 약속을 적습니다. 예정, 논의 중, 계약 불발만 구분합니다.
      </p>
      {error && <p className="mt-4 text-sm text-red-700">미팅 표가 없으면 0404 SQL을 먼저 실행해 주세요.</p>}
      <ul className="mt-6 space-y-3">
        {(meetings ?? []).length === 0 && <li className="text-sm text-wb-muted">아직 적은 미팅이 없습니다.</li>}
        {(meetings ?? []).map((meeting) => (
          <li key={meeting.id} className="wb-card p-5 text-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-bold text-wb-ink">{titles.get(meeting.project_id) ?? "프로젝트"}</p>
              <span className="rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-xs font-bold text-wb-coral">
                {STATUS_LABEL[meeting.status] ?? meeting.status}
              </span>
            </div>
            {meeting.meet_at && (
              <p className="mt-1.5 text-xs font-medium text-wb-muted">
                {new Date(meeting.meet_at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}
              </p>
            )}
            {meeting.note && <p className="mt-2 whitespace-pre-wrap text-wb-ink">{meeting.note}</p>}
          </li>
        ))}
      </ul>

      {acceptedApplications.length > 0 ? (
        <MeetingForm applications={acceptedApplications} />
      ) : (
        <section className="wb-surface mt-8 max-w-xl p-8 text-center">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-wb-coral shadow-xs">
            <CalendarClock size={22} aria-hidden="true" />
          </span>
          <h2 className="mt-4 text-base font-extrabold text-wb-ink">현재 수락된 프로젝트가 없습니다.</h2>
          <p className="mt-1.5 text-xs leading-5 text-wb-muted sm:text-sm">
            프로젝트 지원이 수락되면 여기에서 만날 약속과 미팅 메모를 등록할 수 있어요.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link href="/projects" className="wb-btn-primary px-5 py-2.5 text-xs">
              프로젝트 둘러보기
            </Link>
            <Link href="/me/projects" className="wb-btn-secondary px-5 py-2.5 text-xs">
              내 프로젝트 확인하기
            </Link>
          </div>
        </section>
      )}
    </main>
  );
}
