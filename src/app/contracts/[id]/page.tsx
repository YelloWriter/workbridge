import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { FreelancerProgress } from "@/components/contracts/freelancer-progress";
import { workPhase } from "@/components/contracts/phase";
import { PhaseBadge } from "@/components/projects/ui";
import { SignForm } from "@/components/contracts/sign-form";
import { StampForm } from "@/components/contracts/stamp-form";
import { DeliveryActions } from "@/components/payments/delivery-actions";
import { loadDeliveryResult } from "@/components/payments/delivery-result";
import { ExtensionDecision, ExtensionRequestForm, ReviewLink } from "@/components/contracts/deal-panel";
import { ActionButton } from "@/components/projects/action-button";
import { cancelDeal, terminateUnpaidContract } from "@/app/contracts/deal-actions";
import { dangerButtonClass } from "@/components/projects/ui";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function ContractPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={null}>
      <ContractContent params={params} />
    </Suspense>
  );
}

async function ContractContent({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!uuidPattern.test(id)) notFound();
  if (!isSupabaseConfigured()) {
    return <Shell title="계약서"><Notice>데이터베이스가 연결되지 않아 계약서를 불러올 수 없습니다.</Notice></Shell>;
  }

  const next = `/contracts/${id}`;
  const supabase = await createClient();
  await supabase.rpc("approve_due_deliveries");
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  const { data: profile } = await supabase.from("profiles").select("role, name").eq("id", user.id).maybeSingle();
  if (!profile?.role) redirect(`/onboarding/role?next=${encodeURIComponent(next)}`);
  if (!profile.name?.trim()) redirect(`/me/profile?next=${encodeURIComponent(next)}`);

  const { data: contract, error } = await supabase.from("contracts")
    .select("id, project_id, client_id, freelancer_id, agreed_amount, status, client_signed_at, freelancer_signed_at, client_stamp_url, freelancer_stamp_url, start_date, end_date")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();
  if (error) throw new Error("계약서를 불러오지 못했습니다.");
  if (!contract) {
    return (
      <Shell title="계약서">
        <Notice>이 계약을 볼 수 없습니다.</Notice>
        <Link href="/contracts" className="mt-4 inline-flex text-sm text-teal-800 underline">계약 목록</Link>
      </Shell>
    );
  }

  const [{ data: project }, { data: people }, { data: payments, error: paymentError }, { data: extensions }, { data: myReview }] = await Promise.all([
    supabase.from("projects").select("id, title, status, delivery_requested_at").eq("id", contract.project_id).maybeSingle(),
    supabase.from("profiles").select("id, name, company_name").in("id", [contract.client_id, contract.freelancer_id]),
    supabase.from("payments").select("status, amount, fee_amount, payout_amount").eq("contract_id", contract.id).is("deleted_at", null).order("created_at", { ascending: false }),
    supabase.from("contract_extensions").select("id, extra_days, reason, status").eq("contract_id", contract.id).is("deleted_at", null).order("created_at", { ascending: false }),
    supabase.from("reviews").select("id").eq("contract_id", contract.id).eq("reviewer_id", user.id).is("deleted_at", null).maybeSingle(),
  ]);
  if (paymentError) throw new Error("결제 및 정산 상태를 불러오지 못했습니다.");
  const byId = new Map((people ?? []).map((person) => [person.id, person]));
  const client = byId.get(contract.client_id);
  const freelancer = byId.get(contract.freelancer_id);
  const payment = (payments ?? []).find((row) => ["ready", "paid", "paid_out"].includes(row.status)) ?? payments?.[0] ?? null;
  const paymentStatus = payment?.status ?? null;
  const mineIsClient = user.id === contract.client_id;
  const mySignedAt = mineIsClient ? contract.client_signed_at : contract.freelancer_signed_at;
  const deliveryResult = await loadDeliveryResult(contract.id);
  const signed = contract.status === "signed";
  const phase = workPhase({
    role: mineIsClient ? "client" : "freelancer",
    contractStatus: contract.status,
    projectStatus: project?.status ?? "",
    paymentStatus,
    mySigned: Boolean(mySignedAt),
  });

  return (
    <Shell title="계약서" description="이 내용은 참고용 계약서입니다. 플랫폼은 서명하지 않습니다.">
      <div className="mb-6 rounded-xl border border-teal-300 bg-teal-50 p-5">
        <div className="flex flex-wrap items-center gap-2">
          <PhaseBadge label={phase.badge} size="lg" />
          {contract.status === "signed" && phase.badge !== "체결" && <PhaseBadge label="체결" size="lg" />}
        </div>
        <p className="mt-3 text-lg font-bold text-teal-950">{phase.action}</p>
        {project?.title && <p className="mt-1 text-sm text-slate-700">{project.title}</p>}
      </div>
      <p className="mb-6 text-sm"><Link href="/contracts" className="text-teal-800 underline">계약 목록</Link></p>
      <article className="rounded-2xl border border-slate-200 p-5 sm:p-7">
        <dl className="grid gap-4 sm:grid-cols-2">
          <Fact label="프로젝트명" value={project?.title ?? "프로젝트"} />
          <Fact label="합의 금액" value={won(Number(contract.agreed_amount))} />
          <Fact label="시작일" value={formatDay(contract.start_date)} />
          <Fact label="종료일" value={formatDay(contract.end_date)} />
          <Fact label="창업가" value={personLabel(client?.name, client?.company_name)} />
          <Fact label="빌더" value={personLabel(freelancer?.name, null)} />
          <Fact label="창업가 서명" value={signedAt(contract.client_signed_at)} />
          <Fact label="빌더 서명" value={signedAt(contract.freelancer_signed_at)} />
        </dl>
        {contract.status === "signing" && !mySignedAt && (
          <SignForm contractId={contract.id} roleLabel={mineIsClient ? "창업가" : "빌더"} />
        )}
        {contract.status === "signing" && mySignedAt && (
          <p className="mt-6 text-sm text-slate-700">내 서명은 기록되었습니다. 상대방의 서명을 기다리고 있습니다.</p>
        )}
        {signed && mineIsClient && (
          <div className="mt-6 space-y-3">
            <p className="text-sm font-semibold text-teal-900">양쪽 서명이 끝나 계약이 체결되었습니다.</p>
            <Link href={`/payments/${contract.id}`} className="inline-flex items-center justify-center rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900">
              결제 화면으로 이동
            </Link>
            <p className="text-xs leading-5 text-slate-500">창업가가 대금을 넣는 화면입니다. 결제가 끝나야 작업이 시작됩니다.</p>
          </div>
        )}
        <p className="mt-4 text-sm">
          <Link href={`/contracts/${contract.id}/paper`} className="text-teal-800 underline">인쇄용으로 보기</Link>
          {" · "}
          <Link href="/meetings" className="text-teal-800 underline">미팅</Link>
        </p>
        {signed && project && ["in_progress", "delivered", "completed"].includes(project.status) && (
          <div className="mt-6 rounded-xl border border-teal-200 bg-teal-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-bold text-teal-950">체크포인트 보드 (보고 → 확인 · 작업물 · AI 런칭 검수)</p>
                <p className="mt-1 text-xs text-teal-900">
                  {project.status === "completed"
                    ? "작업 완료 후 작업 로그는 7일, 최종 작업물은 30일 이내에 다운로드할 수 있으며 기간 만료 시 자동 삭제됩니다."
                    : "빌더의 진행 보고를 확인하고, 확정된 방향으로 다음 단계를 진행하세요. 2인 릴레이 디자인 전달도 여기에서 처리합니다."}
                </p>
              </div>
              <Link
                href={`/contracts/${contract.id}/workspace`}
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-900"
              >
                {project.status === "completed" ? "작업 로그 · 작업물 백업하기" : "체크포인트 보드 열기"}
              </Link>
            </div>
          </div>
        )}
        <StampForm
          contractId={contract.id}
          existingStampUrl={mineIsClient ? contract.client_stamp_url : contract.freelancer_stamp_url}
        />
        {signed && !mineIsClient && <FreelancerProgress contractId={contract.id} projectStatus={project?.status ?? ""} payment={payment} />}
        <DeliveryActions
          contractId={contract.id}
          role={mineIsClient ? "client" : "freelancer"}
          projectStatus={project?.status ?? ""}
          paymentStatus={paymentStatus}
          deliveryRequestedAt={project?.delivery_requested_at ?? null}
          deliveryResult={deliveryResult}
        />
        {!mineIsClient && project?.status === "in_progress" && contract.status === "signed" && (
          <ExtensionRequestForm contractId={contract.id} />
        )}
        {mineIsClient && project?.status === "in_progress" && (extensions ?? []).filter((row) => row.status === "pending").map((row) => (
          <ExtensionDecision key={row.id} extensionId={row.id} days={row.extra_days} reason={row.reason} />
        ))}
        {(extensions ?? []).some((row) => row.status !== "pending") && (
          <ul className="mt-4 space-y-1 text-sm text-slate-600">
            {(extensions ?? []).filter((row) => row.status !== "pending").map((row) => (
              <li key={row.id}>{row.status === "approved" ? "연장 승인" : "연장 거절"} · {row.extra_days}일</li>
            ))}
          </ul>
        )}
        {contract.status === "signed" && project?.status === "completed" && !myReview && <ReviewLink contractId={contract.id} />}
        {mineIsClient && project && ["scheduled", "recruiting", "closed", "contract_pending"].includes(project.status) && !["signed", "cancelled"].includes(contract.status) && (
          <div className="mt-6">
            <ActionButton
              action={cancelDeal.bind(null, project.id)}
              label="거래 취소"
              pendingLabel="취소하고 있어요…"
              confirmText="이 프로젝트 거래를 취소할까요? 모집과 합의가 함께 종료됩니다."
              className={dangerButtonClass}
            />
          </div>
        )}
        {contract.status === "signed" && project?.status === "contract_pending" && !["paid", "paid_out"].includes(paymentStatus ?? "") && (
          <div className="mt-6 space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <p className="text-sm text-slate-600">
              양측 서명이 완료되어 일반 거래 취소는 불가합니다. 아직 에스크로 결제가 진행되지 않았으므로 거래를 중단하려면 아래 미결제 계약 해지를 이용해 주세요.
            </p>
            <ActionButton
              action={terminateUnpaidContract.bind(null, contract.id)}
              label="미결제 계약 해지"
              pendingLabel="해지하고 있어요…"
              confirmText="아직 결제가 진행되지 않은 체결 계약입니다. 미결제 계약을 해지하고 프로젝트를 취소 상태로 종료할까요?"
              className={dangerButtonClass}
            />
          </div>
        )}
        {mineIsClient && contract.status === "signed" && project && ["in_progress", "delivered"].includes(project.status) && (
          <p className="mt-6 text-sm text-slate-600">
            계약 체결 이후에는 임의로 취소할 수 없습니다. 정상 완료 승인 또는{" "}
            {paymentStatus === "paid" ? (
              <Link href="/payments/refund" className="underline text-slate-900">환불 요청</Link>
            ) : (
              "환불 흐름"
            )}
            을 이용해 주세요.
          </p>
        )}
      </article>
    </Shell>
  );
}

function personLabel(name?: string | null, company?: string | null) {
  const who = name?.trim() || "이름 없음";
  return company?.trim() ? `${who} · ${company.trim()}` : who;
}

function signedAt(value: string | null) {
  if (!value) return "아직 서명하지 않음";
  return new Intl.DateTimeFormat("ko-KR", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Seoul" }).format(new Date(value));
}

function won(amount: number) {
  if (!Number.isFinite(amount)) return "금액 확인 필요";
  return `${amount.toLocaleString("ko-KR")}원`;
}

function formatDay(value: string | null) {
  if (!value) return "기간 미정";
  const [year, month, day] = value.slice(0, 10).split("-");
  if (!year || !month || !day) return value;
  return `${year}.${month}.${day}.`;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-sm text-slate-500">{label}</dt>
      <dd className="mt-1 font-semibold">{value}</dd>
    </div>
  );
}

function Shell({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-14">
      <p className="mb-2 text-sm font-semibold text-teal-700">WorkBridge</p>
      <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
      {description && <p className="mt-3 text-slate-600">{description}</p>}
      <div className="mt-8">{children}</div>
    </main>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-slate-200 bg-slate-50 p-5 text-sm leading-7 text-slate-700">{children}</p>;
}
