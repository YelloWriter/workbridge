import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { AgreementActions } from "@/components/contracts/agreement-actions";
import { workPhase } from "@/components/contracts/phase";
import { PhaseBadge } from "@/components/projects/ui";
import { ListRowsSkeleton } from "@/components/ui/skeleton";

export default function ContractsPage() {
  return (
    <Suspense fallback={<Shell title="계약 목록"><ListRowsSkeleton count={4} /></Shell>}>
      <ContractsContent />
    </Suspense>
  );
}

async function ContractsContent() {
  await connection();
  if (!isSupabaseConfigured()) {
    return (
      <Shell title="계약 목록" description="내가 당사자인 계약과, 아직 동의가 필요한 금액을 봅니다.">
        <Notice>데이터베이스가 연결되지 않아 계약을 불러올 수 없습니다.</Notice>
      </Shell>
    );
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/contracts");
  const { data: profile } = await supabase.from("profiles").select("role, name").eq("id", user.id).maybeSingle();
  if (!profile?.role) redirect("/onboarding/role?next=/contracts");
  if (!profile.name?.trim()) redirect("/me/profile?next=/contracts");

  const [{ data: contracts, error: contractError }, { data: accepted, error: applicationError }] = await Promise.all([
    supabase.from("contracts")
      .select("id, project_id, application_id, client_id, freelancer_id, agreed_amount, status, client_signed_at, freelancer_signed_at, start_date, end_date, created_at")
      .is("deleted_at", null)
      .order("created_at", { ascending: false }),
    supabase.from("applications")
      .select("id, project_id, freelancer_id, accepted_agreed_amount, proposed_days")
      .eq("status", "accepted")
      .is("deleted_at", null),
  ]);
  if (contractError || applicationError) throw new Error("계약을 불러오지 못했습니다.");

  const rows = contracts ?? [];
  const contracted = new Set(rows.map((row) => row.application_id));
  const pending = (accepted ?? []).filter((row) => !contracted.has(row.id));
  const projectIds = [...new Set([...rows.map((row) => row.project_id), ...pending.map((row) => row.project_id)])];
  const contractIds = rows.map((row) => row.id);
  const [{ data: projects }, { data: payments }] = await Promise.all([
    projectIds.length
      ? supabase.from("projects").select("id, title, status").in("id", projectIds)
      : Promise.resolve({ data: [] as { id: string; title: string; status: string }[] }),
    contractIds.length
      ? supabase.from("payments").select("contract_id, status").in("contract_id", contractIds).is("deleted_at", null)
      : Promise.resolve({ data: [] as { contract_id: string; status: string }[] }),
  ]);
  const titles = new Map((projects ?? []).map((project) => [project.id, project.title as string]));
  const projectStatus = new Map((projects ?? []).map((project) => [project.id, project.status as string]));
  const paymentStatus = new Map<string, string>();
  for (const payment of payments ?? []) {
    const current = paymentStatus.get(payment.contract_id);
    paymentStatus.set(payment.contract_id, preferPayment(current, payment.status));
  }

  return (
    <Shell title="계약 목록" description="체결된 계약서는 여기서 언제든 다시 볼 수 있습니다. 합의 금액은 창업가가 수락할 때 입력한 금액입니다.">
      {pending.length > 0 && (
        <section className="mb-8 space-y-3">
          <h2 className="text-lg font-semibold">동의를 기다리는 금액</h2>
          {pending.map((row) => {
            const mine = row.freelancer_id === user.id;
            const amount = Number(row.accepted_agreed_amount);
            return (
              <article key={row.id} id={`application-${row.id}`} className="scroll-mt-28 rounded-xl border border-slate-200 p-5">
                <h3 className="text-lg font-semibold">{titles.get(row.project_id) ?? "프로젝트"}</h3>
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <PhaseBadge label="금액 합의 중" size="lg" />
                  <p className="text-sm font-semibold text-slate-900">{mine ? "금액에 동의해 주세요." : "빌더의 금액 동의를 기다리는 중입니다."}</p>
                </div>
                <p className="mt-2 text-sm text-slate-700">합의 금액 {Number.isFinite(amount) ? won(amount) : "확인 필요"} · {row.proposed_days}일</p>
                {mine ? (
                  <>
                    <p className="mt-2 text-sm leading-6 text-slate-600">창업가가 수락 화면에서 입력한 금액입니다. 동의하면 계약서가 만들어지고, 거부하면 이 지원만 거절됩니다.</p>
                    <AgreementActions applicationId={row.id} />
                  </>
                ) : (
                  <Link href={`/projects/${row.project_id}/applicants`} className="mt-4 inline-flex rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50">지원자 관리로 이동</Link>
                )}
              </article>
            );
          })}
        </section>
      )}

      {rows.length === 0 ? (
        <div className="wb-surface p-8 text-center">
          <p className="text-base font-bold text-wb-ink">
            {pending.length ? "아직 체결된 계약서는 없어요." : "진행 중인 합의나 계약이 없어요."}
          </p>
          <p className="mt-1.5 text-sm text-wb-muted">
            {profile.role === "client"
              ? "AI 런칭 스튜디오에서 프로젝트를 등록하고 빌더와 금액을 합의하면 전자계약서가 자동으로 만들어져요."
              : "모집 중인 프로젝트에 지원해 합의 금액에 동의하면 안전하게 전자계약을 체결할 수 있어요."}
          </p>
          <div className="mt-5">
            <Link
              href={profile.role === "client" ? "/studio" : "/projects"}
              className="inline-flex rounded-full bg-wb-coral px-5 py-2.5 text-xs font-semibold text-white hover:bg-wb-coral-hover"
            >
              {profile.role === "client" ? "AI 런칭 스튜디오 시작하기" : "모집 중인 프로젝트 찾기"}
            </Link>
          </div>
        </div>
      ) : (
        <section className="space-y-4">
          <h2 className="text-lg font-bold text-wb-ink">내 계약서</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {rows.map((row) => {
              const role = row.client_id === user.id ? "client" : "freelancer";
              const phase = workPhase({
                role,
                contractStatus: row.status,
                projectStatus: projectStatus.get(row.project_id) ?? "",
                paymentStatus: paymentStatus.get(row.id) ?? null,
                mySigned: Boolean(role === "client" ? row.client_signed_at : row.freelancer_signed_at),
              });
              return (
                <article key={row.id} className="wb-card-interactive flex flex-col justify-between p-6">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <PhaseBadge label={phase.badge} size="md" />
                      {row.status === "signed" && phase.badge !== "체결" && <PhaseBadge label="체결" size="md" />}
                    </div>
                    <h3 className="mt-3 text-lg font-bold leading-snug text-wb-ink">{titles.get(row.project_id) ?? "프로젝트"}</h3>
                    <p className="mt-1.5 text-xs font-medium text-wb-coral">{phase.action}</p>
                    <p className="mt-3 text-sm font-semibold text-wb-ink">{won(Number(row.agreed_amount))}</p>
                    <p className="mt-0.5 text-xs text-wb-muted">{formatDay(row.start_date)} ~ {formatDay(row.end_date)}</p>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-wb-line pt-4">
                    <Link href={`/contracts/${row.id}`} className="inline-flex rounded-full bg-wb-coral px-4 py-2 text-xs font-semibold text-white transition hover:bg-wb-coral-hover">
                      계약서 보기
                    </Link>
                    {row.status === "signed" && ["in_progress", "delivered", "completed"].includes(projectStatus.get(row.project_id) ?? "") && (
                      <Link href={`/contracts/${row.id}/workspace`} className="inline-flex rounded-full border border-wb-line bg-wb-cream px-4 py-2 text-xs font-semibold text-wb-ink transition hover:bg-[#e9ebe0]">
                        체크포인트 보드
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}
    </Shell>
  );
}

function preferPayment(current: string | undefined, next: string) {
  const rank: Record<string, number> = { paid_out: 5, paid: 4, ready: 3, refunded: 2, failed: 1 };
  if (!current) return next;
  return (rank[next] ?? 0) >= (rank[current] ?? 0) ? next : current;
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

function Shell({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14">
      <div className="mb-8 border-b border-wb-line pb-6">
        <p className="mb-2 inline-flex rounded-full bg-wb-cream px-3 py-1 text-xs font-semibold text-wb-coral">WorkBridge</p>
        <h1 className="text-2xl font-bold tracking-tight text-wb-ink sm:text-3xl">{title}</h1>
        {description && <p className="mt-2.5 max-w-2xl text-sm leading-6 text-wb-muted">{description}</p>}
      </div>
      <div>{children}</div>
    </main>
  );
}

function Notice({ children }: { children: ReactNode }) {
  return <p className="rounded-2xl border border-wb-line bg-wb-cream p-5 text-sm leading-7 text-wb-ink">{children}</p>;
}
