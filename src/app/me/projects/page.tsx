import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ActionButton } from "@/components/projects/action-button";
import { getViewer, isSupabaseConfigured, listMyProjects } from "@/components/projects/server";
import { currentTime, dealStatusLabel } from "@/components/projects/model";
import { buttonClass, dangerButtonClass, Notice, PageShell, PreviewNotice, ProjectCard, subButtonClass } from "@/components/projects/ui";
import { closeProject, deleteProject } from "@/app/projects/actions";
import { cancelDeal, terminateUnpaidContract } from "@/app/contracts/deal-actions";
import { createClient } from "@/lib/supabase/server";
import { ProjectsGridSkeleton } from "@/components/ui/skeleton";

export default function MyProjectsPage() {
  return (
    <PageShell
      title="내 프로젝트"
      description="내가 등록한 프로젝트와 거래 단계를 한눈에 확인해요."
      actions={<Link href="/projects/new" className={buttonClass}>프로젝트 등록</Link>}
    >
      <Suspense fallback={<ProjectsGridSkeleton showFilter={false} />}>
        <MyProjects />
      </Suspense>
    </PageShell>
  );
}

async function MyProjects() {
  await connection();
  const preview = !isSupabaseConfigured();
  let userId = "preview";
  if (!preview) {
    const viewer = await getViewer();
    if (!viewer.id) redirect("/login?next=%2Fme%2Fprojects");
    if (!viewer.role) redirect("/onboarding/role?next=%2Fme%2Fprojects");
    if (viewer.role !== "client") return <Notice>내 프로젝트는 창업가 계정에서 볼 수 있어요. 빌더는 <Link href="/me/applications" className="underline">내 지원 현황</Link>을 이용해 주세요.</Notice>;
    userId = viewer.id;
  }

  const projects = await listMyProjects(userId);
  const now = currentTime();
  const signedContractByProject = new Map<string, string>();
  if (!preview) {
    const pendingProjectIds = projects.filter((p) => p.status === "contract_pending").map((p) => p.id);
    if (pendingProjectIds.length > 0) {
      const supabase = await createClient();
      const { data: signedContracts } = await supabase
        .from("contracts")
        .select("id, project_id")
        .in("project_id", pendingProjectIds)
        .eq("status", "signed")
        .is("deleted_at", null);
      for (const row of signedContracts ?? []) {
        if (!signedContractByProject.has(row.project_id)) {
          signedContractByProject.set(row.project_id, row.id);
        }
      }
    }
  }

  return (
    <>
      {preview && <PreviewNotice />}
      {projects.length === 0 ? (
        <div className="wb-surface p-8 text-center">
          <p className="text-base font-bold text-wb-ink">아직 첫 프로젝트가 없네요!</p>
          <p className="mt-1.5 text-sm text-wb-muted">
            거창한 계획이 없어도 괜찮아요. 지금 떠오른 생각부터 가볍게 꺼내 볼까요?
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link href="/studio" className="rounded-full bg-wb-coral px-5 py-2.5 text-xs font-bold text-white hover:bg-wb-coral-hover">
              첫 아이디어 정리하러 가기
            </Link>
            <Link href="/projects/new" className="rounded-full border border-wb-line bg-white px-5 py-2.5 text-xs font-semibold text-wb-ink hover:bg-wb-cream">
              직접 프로젝트 등록
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {projects.map((project) => {
            const open = project.display_status === "recruiting";
            const editable = open && ["scheduled", "recruiting"].includes(project.status);
            const deletable = ["scheduled", "recruiting", "closed", "cancelled"].includes(project.status);
            const signedUnpaidContractId = signedContractByProject.get(project.id) ?? null;
            const preContractCancellable = ["scheduled", "recruiting", "contract_pending"].includes(project.status) && !signedUnpaidContractId;
            return (
              <ProjectCard
                key={project.id}
                project={project}
                statusLabel={signedUnpaidContractId ? "결제 대기" : dealStatusLabel(project, now)}
                footer={
                  <>
                    <Link href={`/projects/${project.id}`} className={subButtonClass}>상세</Link>
                    <Link href={`/projects/${project.id}/applicants`} className={subButtonClass}>지원자 보기 ({project.applicant_count})</Link>
                    {signedUnpaidContractId && (
                      <Link href={`/payments/${signedUnpaidContractId}`} className={buttonClass}>결제하기</Link>
                    )}
                    {editable && <Link href={`/projects/${project.id}/edit`} className={subButtonClass}>수정</Link>}
                    {open && (
                      <ActionButton action={closeProject.bind(null, project.id)} label="모집 마감" pendingLabel="마감하고 있어요…"
                        confirmText="지금 모집을 마감할까요? 검토 중인 지원은 모두 거절 처리되고 지원자에게 알림이 가요."
                        className={dangerButtonClass} />
                    )}
                    {deletable && (
                      <ActionButton action={deleteProject.bind(null, project.id)} label="삭제" pendingLabel="삭제하고 있어요…"
                        confirmText="이 프로젝트를 삭제할까요?" className={dangerButtonClass} />
                    )}
                    {preContractCancellable && (
                      <ActionButton action={cancelDeal.bind(null, project.id)} label="거래 취소" pendingLabel="취소하고 있어요…"
                        confirmText="이 프로젝트를 취소할까요? 계약 체결 이전 단계에서만 취소할 수 있습니다."
                        className={dangerButtonClass} />
                    )}
                    {signedUnpaidContractId && (
                      <ActionButton
                        action={terminateUnpaidContract.bind(null, signedUnpaidContractId)}
                        label="미결제 계약 해지"
                        pendingLabel="해지하고 있어요…"
                        confirmText="아직 결제가 진행되지 않은 체결 계약입니다. 미결제 계약을 해지하고 프로젝트를 취소 상태로 종료할까요?"
                        className={dangerButtonClass}
                      />
                    )}
                  </>
                }
              />
            );
          })}
        </div>
      )}
    </>
  );
}
