import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireMember, isSupabaseConfigured } from "@/components/applications/server";
import { Section, Notice, SetupNotice } from "@/components/applications/section";
import { DecisionForm } from "@/components/applications/decision-form";
import { ReproposeForm } from "@/components/applications/repropose-form";
import { type Application, statusLabels, reasonLabels, money, dateTime, uuidPattern } from "@/components/applications/model";
import { ApplicationPagination, applicationPageSize, pageNumber } from "@/components/applications/pagination";

type ApplicantsProps = { params: Promise<{ id: string }>; searchParams: Promise<{ page?: string | string[] }> };
export default function ApplicantsPage(props: ApplicantsProps) {
  return <Suspense fallback={<Section title="지원자 관리" description="지원서를 확인하고 있습니다."><Notice>불러오는 중…</Notice></Section>}><ApplicantsContent {...props} /></Suspense>;
}
async function ApplicantsContent({ params, searchParams }: ApplicantsProps) {
  const { id } = await params;
  if (!uuidPattern.test(id)) notFound();
  if (!isSupabaseConfigured()) return <Section title="지원자 관리" description="지원서를 검토하고 함께할 파트너를 선택하세요."><SetupNotice /></Section>;
  const { supabase, user, profile } = await requireMember(`/projects/${id}/applicants`);
  const { data: project, error } = await supabase.from("projects").select("id,title,client_id,status").eq("id", id).is("deleted_at", null).maybeSingle();
  if (error) throw new Error("프로젝트를 불러오지 못했습니다.");
  if (!project || profile.role !== "client" || project.client_id !== user.id) notFound();
  const page = pageNumber((await searchParams).page);
  const { data, error: applicationsError, count } = await supabase.from("applications")
    .select("id,project_id,freelancer_id,cover_letter,proposed_amount,proposed_days,status,reject_reason,accepted_agreed_amount,created_at,freelancer:profiles!applications_freelancer_id_fkey(name,category,skills,career_years)", { count: "exact" })
    .eq("project_id", id).is("deleted_at", null).order("created_at", { ascending: true }).order("id", { ascending: true })
    .range((page - 1) * applicationPageSize, page * applicationPageSize - 1);
  if (applicationsError) throw new Error("지원서를 불러오지 못했습니다.");
  const applications = (data ?? []) as unknown as (Application & { freelancer: { name: string | null; category: string | null; skills: string[] | null; career_years: number | null } | null })[];
  const negotiating = project.status === "contract_pending";
  return <Section title="지원자 관리" description={project.title} role="client">
    <nav aria-label="의뢰인 이동 메뉴" className="mb-6 flex flex-wrap gap-4 text-sm text-teal-800 underline">
      <Link href="/me/projects">← 내 프로젝트</Link>
      <Link href={`/projects/${id}`}>프로젝트 상세</Link>
      <Link href="/contracts">계약 목록</Link>
    </nav>
    {negotiating && <div className="mb-6"><Notice>금액 합의가 진행 중입니다. 다른 미처리 지원서는 자동 거절되었으며, 합의가 결렬되면 프로젝트가 다시 모집 중으로 바뀌고 새 합의 금액을 재제안하거나 새 지원자를 받을 수 있습니다. 계약 진행은 <Link className="underline" href="/contracts">계약 목록</Link>에서 확인합니다.</Notice></div>}
    <p className="mb-4 text-sm text-slate-600">지원서 {count ?? 0}개</p>
    {!applications.length ? <Notice>아직 도착한 지원서가 없습니다.</Notice> : <div className="space-y-4">{applications.map((app, index) =>
      <article key={app.id} className="rounded-xl border border-slate-200 p-5 sm:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-semibold">{app.freelancer?.name ?? `지원자 ${(page - 1) * applicationPageSize + index + 1}`} <Link href={`/users/${app.freelancer_id}`} className="ml-3 text-sm font-normal text-teal-700 underline">프로필 보기</Link></h2>
          <span className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-800">{app.status === "accepted" && negotiating ? "합의 진행중" : statusLabels[app.status]}</span>
        </div>
        <p className="mt-3 text-sm text-slate-600">
          {[app.freelancer?.category, app.freelancer?.career_years != null ? `경력 ${app.freelancer.career_years}년` : null].filter(Boolean).join(" · ") || "분야·경력 미입력"}
          {" · "}제안 {money(app.proposed_amount)} · {app.proposed_days}일 · {dateTime(app.created_at)}
        </p>
        {(app.freelancer?.skills ?? []).length > 0 && <ul className="mt-3 flex flex-wrap gap-2">{(app.freelancer?.skills ?? []).slice(0, 8).map((skill) => <li key={skill} className="rounded-full bg-slate-100 px-2 py-1 text-xs text-slate-700">{skill}</li>)}</ul>}
        <details className="mt-5"><summary className="cursor-pointer text-sm font-semibold text-teal-800">지원서 보기</summary>
          <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7">{app.cover_letter}</p>
        </details>
        {app.reject_reason && <p className="mt-4 text-sm text-slate-600">{project.status === "cancelled" && app.reject_reason === "closed" ? "의뢰인이 프로젝트를 취소했습니다." : reasonLabels[app.reject_reason]}</p>}
        {app.status === "accepted" && app.accepted_agreed_amount && <p className="mt-4 text-sm">계약 협의 시작 금액: {money(app.accepted_agreed_amount)}</p>}
        {app.status === "pending" && negotiating && <p className="mt-4 text-sm text-slate-600">다른 지원자와 합의하는 동안에는 이 지원서를 고르지 않습니다.</p>}
        {app.status === "pending" && project.status === "recruiting" && <DecisionForm projectId={id} applicationId={app.id} proposedAmount={app.proposed_amount} />}
        {app.status === "rejected" && app.reject_reason === "negotiation_failed" && project.status === "recruiting" && (
          <ReproposeForm
            projectId={id}
            applicationId={app.id}
            defaultAmount={app.accepted_agreed_amount ?? app.proposed_amount}
            previousAgreedAmount={app.accepted_agreed_amount}
          />
        )}
      </article>)}</div>}
    <ApplicationPagination path={`/projects/${id}/applicants`} page={page} count={count ?? 0} />
  </Section>;
}
