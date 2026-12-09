import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { requireMember, isSupabaseConfigured } from "@/components/applications/server";
import { Section, Notice, SetupNotice } from "@/components/applications/section";
import { DecisionForm } from "@/components/applications/decision-form";
import { ReproposeForm } from "@/components/applications/repropose-form";
import { type Application, statusLabels, reasonLabels, money, dateTime, uuidPattern } from "@/components/applications/model";
import { ApplicationPagination, applicationPageSize, pageNumber } from "@/components/applications/pagination";
import { ApplicantCard } from "./applicant-card";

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
    .select("id,project_id,freelancer_id,cover_letter,proposed_amount,proposed_days,status,reject_reason,accepted_agreed_amount,created_at,freelancer:profiles!applications_freelancer_id_fkey(name,category,skills,career_years,hourly_rate,portfolio_url)", { count: "exact" })
    .eq("project_id", id).is("deleted_at", null).order("created_at", { ascending: true }).order("id", { ascending: true })
    .range((page - 1) * applicationPageSize, page * applicationPageSize - 1);
  if (applicationsError) throw new Error("지원서를 불러오지 못했습니다.");
  const applications = (data ?? []) as unknown as (Application & { freelancer: { name: string | null; category: string | null; skills: string[] | null; career_years: number | null; hourly_rate: number | null; portfolio_url: string | null } | null })[];
  const negotiating = project.status === "contract_pending";
  return <Section title="지원자 관리" description={project.title} role="client">
    <nav aria-label="의뢰인 이동 메뉴" className="mb-6 flex flex-wrap gap-4 text-sm text-teal-800 underline">
      <Link href="/me/projects">← 내 프로젝트</Link>
      <Link href={`/projects/${id}`}>프로젝트 상세</Link>
      <Link href="/contracts">계약 목록</Link>
    </nav>
    {negotiating && (
      <div className="mb-6 rounded-xl border border-teal-300 bg-teal-50 p-5">
        <p className="text-base font-semibold leading-7 text-teal-950">프리랜서의 금액 동의를 기다리는 중입니다. 동의하면 계약서가 만들어지고 서명 단계로 넘어갑니다.</p>
        <Link href="/contracts" className="mt-4 inline-flex items-center justify-center rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900">계약 목록으로 이동</Link>
        <p className="mt-3 text-sm leading-6 text-slate-600">합의가 결렬되면 프로젝트가 다시 모집 중으로 바뀌고, 새 합의 금액을 재제안하거나 새 지원자를 받을 수 있습니다. 다른 미처리 지원서는 이미 자동 거절되었습니다.</p>
      </div>
    )}
    <p className="mb-4 text-sm text-slate-600">지원서 {count ?? 0}개</p>
    {!applications.length ? <Notice>아직 도착한 지원서가 없습니다.</Notice> : <div className="space-y-4">{applications.map((app, index) =>
      <ApplicantCard
        key={app.id}
        name={app.freelancer?.name?.trim() || `지원자 ${(page - 1) * applicationPageSize + index + 1}`}
        profileHref={`/users/${app.freelancer_id}`}
        statusLabel={app.status === "accepted" && negotiating ? "합의 진행중" : statusLabels[app.status]}
        category={app.freelancer?.category ?? null}
        careerYears={app.freelancer?.career_years ?? null}
        proposedAmount={app.proposed_amount}
        proposedDays={app.proposed_days}
        createdLabel={dateTime(app.created_at)}
        skills={app.freelancer?.skills ?? []}
        coverLetter={app.cover_letter}
        hourlyRate={app.freelancer?.hourly_rate ?? null}
        portfolioUrl={app.freelancer?.portfolio_url ?? null}
      >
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
      </ApplicantCard>)}</div>}
    <ApplicationPagination path={`/projects/${id}/applicants`} page={page} count={count ?? 0} />
  </Section>;
}
