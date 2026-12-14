import Link from "next/link";
import { freelancerNextStep } from "@/components/applications/freelancer-flow";
import { Suspense } from "react";
import { requireMember, isSupabaseConfigured } from "@/components/applications/server";
import { Section, Notice, SetupNotice } from "@/components/applications/section";
import { type Application, statusLabels, reasonLabels, money, dateTime } from "@/components/applications/model";
import { EditApplicationForm, GiveUpButton, WithdrawButton } from "@/components/applications/my-application-actions";
import { ApplicationPagination, applicationPageSize, pageNumber } from "@/components/applications/pagination";
import { ListRowsSkeleton } from "@/components/ui/skeleton";

export default function MyApplicationsPage(props: { searchParams: Promise<{ page?: string | string[] }> }) {
  return <Suspense fallback={<Section title="내 지원 현황" description="지원 내역을 확인하고 있습니다."><ListRowsSkeleton count={4} /></Section>}><MyApplicationsContent {...props} /></Suspense>;
}
async function MyApplicationsContent({ searchParams }: { searchParams: Promise<{ page?: string | string[] }> }) {
  if (!isSupabaseConfigured()) return <Section title="내 지원 현황" description="지원 내역과 결과를 한곳에서 확인하세요."><SetupNotice /></Section>;
  const { supabase, user, profile } = await requireMember("/me/applications");
  if (profile.role !== "freelancer") return <Section title="내 지원 현황" description="빌더의 지원 내역입니다."><Notice>창업가는 본인 프로젝트의 지원자 관리 메뉴를 이용해 주세요.</Notice></Section>;
  const page = pageNumber((await searchParams).page);
  const { data, error, count } = await supabase.from("applications")
    .select("id,project_id,freelancer_id,cover_letter,proposed_amount,proposed_days,status,reject_reason,accepted_agreed_amount,created_at", { count: "exact" })
    .eq("freelancer_id", user.id).is("deleted_at", null).order("created_at", { ascending: false }).order("id", { ascending: false })
    .range((page - 1) * applicationPageSize, page * applicationPageSize - 1);
  if (error) throw new Error("지원 내역을 불러오지 못했습니다.");
  const applications = (data ?? []) as Application[];
  const ids = [...new Set(applications.map(a => a.project_id))];
  const projects = ids.length ? await supabase.from("projects").select("id,title,status").in("id", ids) : null;
  if (projects?.error) throw new Error("프로젝트 정보를 불러오지 못했습니다.");
  const acceptedIds = applications.filter(app => app.status === "accepted").map(app => app.id);
  const contracts = acceptedIds.length ? await supabase.from("contracts")
    .select("id,application_id,status").in("application_id", acceptedIds).eq("freelancer_id", user.id)
    .is("deleted_at", null).order("created_at", { ascending: false }) : null;
  if (contracts?.error) throw new Error("계약 진행 상태를 불러오지 못했습니다.");
  const contractByApplication = new Map<string, { id: string; status: string }>();
  for (const contract of contracts?.data ?? []) if (!contractByApplication.has(contract.application_id)) contractByApplication.set(contract.application_id, contract);
  const contractIds = [...contractByApplication.values()].map(contract => contract.id);
  const payments = contractIds.length ? await supabase.from("payments").select("contract_id,status")
    .in("contract_id", contractIds).is("deleted_at", null).order("created_at", { ascending: false }) : null;
  if (payments?.error) throw new Error("작업 및 정산 상태를 불러오지 못했습니다.");
  const paymentByContract = new Map<string, string>();
  for (const payment of payments?.data ?? []) if (!paymentByContract.has(payment.contract_id)) paymentByContract.set(payment.contract_id, payment.status);
  const titles = new Map((projects?.data ?? []).map(p => [p.id, p.title]));
  const projectStatus = new Map((projects?.data ?? []).map(p => [p.id, p.status as string]));
  return <Section title="내 지원 현황" description="거절된 지원서도 결과와 이유를 계속 확인할 수 있습니다.">
    <nav aria-label="빌더 진행 메뉴" className="mb-6 flex flex-wrap gap-4 text-sm text-teal-800 underline">
      <Link href="/projects">프로젝트 찾기</Link><Link href="/me/bookmarks">북마크</Link><Link href="/contracts">내 계약</Link><Link href="/payments/history">정산 내역</Link>
    </nav>
    <p className="mb-4 text-sm text-slate-600">전체 지원 {count ?? 0}건</p>
    {!applications.length ? <Notice>아직 지원한 프로젝트가 없습니다. <Link href="/projects" className="underline">프로젝트 찾기</Link></Notice>
      : <div className="space-y-4">{applications.map(app => <article key={app.id} className="rounded-xl border border-slate-200 p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h2 className="font-semibold"><Link href={`/projects/${app.project_id}`}>{titles.get(app.project_id) ?? "프로젝트 지원 내역"}</Link></h2>
          <span className={`rounded-full px-3 py-1 text-sm ${app.status === "accepted" ? "bg-teal-50 text-teal-800" : "bg-slate-100 text-slate-800"}`}>{statusLabels[app.status]}</span>
        </div>
        <p className="mt-3 text-sm text-slate-600">제안 {money(app.proposed_amount)} · {app.proposed_days}일</p>
        <p className="mt-2 text-xs text-slate-500">지원일 {dateTime(app.created_at)}</p>
        {app.reject_reason && <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{projectStatus.get(app.project_id) === "cancelled" && app.reject_reason === "closed" ? "창업가가 프로젝트를 취소했습니다." : reasonLabels[app.reject_reason]}</p>}
        {app.status === "accepted" && (() => {
          const contract = contractByApplication.get(app.id);
          const step = freelancerNextStep({ applicationId: app.id, contractId: contract?.id, contractStatus: contract?.status, projectStatus: projectStatus.get(app.project_id), paymentStatus: contract ? paymentByContract.get(contract.id) : null });
          return <p className="mt-4 text-sm text-teal-800">수락됨 · 시작 금액 {money(app.accepted_agreed_amount ?? app.proposed_amount)} · <Link className="underline" href={step.href}>{step.label}</Link></p>;
        })()}
        {app.status === "accepted" && !contractByApplication.has(app.id) && projectStatus.get(app.project_id) === "contract_pending" && <GiveUpButton applicationId={app.id} />}
        {app.status === "pending" && projectStatus.get(app.project_id) === "recruiting" && <div className="mt-4 flex flex-wrap gap-4"><EditApplicationForm applicationId={app.id} coverLetter={app.cover_letter} amount={app.proposed_amount} days={app.proposed_days} /><WithdrawButton applicationId={app.id} /></div>}
        <details className="mt-5"><summary className="cursor-pointer text-sm text-teal-800">내 지원서 보기</summary><p className="mt-3 whitespace-pre-wrap break-words text-sm leading-7">{app.cover_letter}</p></details>
      </article>)}</div>}
    <ApplicationPagination path="/me/applications" page={page} count={count ?? 0} />
  </Section>;
}
