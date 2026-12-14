import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { ExternalLink } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import { PACK_STAGE_LABELS, type PackStage } from "@/components/studio/blueprint-schema";
import { DetailCardSkeleton } from "@/components/ui/skeleton";
import {
  DeliverableBox,
  DesignHandoffForm,
  LaunchChecklist,
  ReportForm,
  ReportTimeline,
  RetentionBanner,
  type ChecklistItem,
  type DeliverableItem,
  type ReportItem,
} from "@/components/workspace/workspace-client";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DAY_MS = 24 * 60 * 60 * 1000;

export default function ContractWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <main className="mx-auto w-full max-w-4xl px-5 py-10 sm:py-14">
      <Suspense fallback={<DetailCardSkeleton />}>
        <WorkspaceContent params={params} />
      </Suspense>
    </main>
  );
}

async function WorkspaceContent({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  if (!UUID_RE.test(id)) notFound();
  if (!isSupabaseConfigured()) {
    return <p className="text-sm text-slate-600">데이터베이스 연결이 준비되지 않았습니다.</p>;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/contracts/${id}/workspace`)}`);

  const { data: contract } = await supabase
    .from("contracts")
    .select("id, project_id, client_id, freelancer_id, agreed_amount, status, start_date, end_date")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!contract || (contract.client_id !== user.id && contract.freelancer_id !== user.id)) {
    return (
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-700">
        이 체크포인트 보드를 볼 수 없습니다.
      </div>
    );
  }

  const isClient = contract.client_id === user.id;

  // 체크리스트가 비어 있으면 1회 자동 시드 (멱등)
  await supabase.rpc("seed_contract_checklists", { p_contract_id: contract.id });

  const [{ data: project }, { data: rawReports }, { data: rawChecklists }, { data: rawDeliverables }] =
    await Promise.all([
      supabase
        .from("projects")
        .select("id, title, status, pack_stage, blueprint_id, completed_at, created_at")
        .eq("id", contract.project_id)
        .maybeSingle(),
      supabase
        .from("contract_reports")
        .select("*")
        .eq("contract_id", contract.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: false }),
      supabase
        .from("contract_checklists")
        .select("id, label, category, freelancer_checked_at, client_checked_at")
        .eq("contract_id", contract.id)
        .order("sort_order", { ascending: true }),
      supabase
        .from("contract_deliverables")
        .select("*")
        .eq("contract_id", contract.id)
        .is("deleted_at", null)
        .order("created_at", { ascending: false }),
    ]);

  const packStage = (project?.pack_stage ?? "single") as PackStage;
  const active = Boolean(project && ["in_progress", "delivered"].includes(project.status));
  const ended = Boolean(project && ["completed", "cancelled"].includes(project.status));

  let logDaysLeft: number | null = null;
  let deliverableDaysLeft: number | null = null;
  if (ended && project) {
    const endedAt = new Date(project.completed_at ?? project.created_at ?? Date.now()).getTime();
    const elapsedDays = (Date.now() - endedAt) / DAY_MS;
    logDaysLeft = Math.max(0, Math.ceil(7 - elapsedDays));
    deliverableDaysLeft = Math.max(0, Math.ceil(30 - elapsedDays));
  }

  // 보고 첨부 이미지 서명 URL 발급
  const reports: ReportItem[] = await Promise.all(
    (rawReports ?? []).map(async (r) => {
      const signedImages: string[] = [];
      if (!r.media_expired_at && Array.isArray(r.attachment_paths)) {
        for (const path of r.attachment_paths as string[]) {
          const { data } = await supabase.storage.from("work-reports").createSignedUrl(path, 3600);
          if (data?.signedUrl) signedImages.push(data.signedUrl);
        }
      }
      return {
        id: r.id,
        title: r.title,
        summary: r.summary,
        decision_prompt: r.decision_prompt,
        status: r.status,
        client_feedback: r.client_feedback,
        confirmed_at: r.confirmed_at,
        media_expired_at: r.media_expired_at,
        created_at: r.created_at,
        signedImages,
      };
    })
  );

  // 작업물 다운로드 서명 URL 발급
  const deliverables: DeliverableItem[] = await Promise.all(
    (rawDeliverables ?? []).map(async (d) => {
      let downloadUrl: string | null = null;
      if (!d.expired_at && d.storage_path) {
        const { data } = await supabase.storage.from("work-deliverables").createSignedUrl(d.storage_path, 3600);
        downloadUrl = data?.signedUrl ?? null;
      }
      return {
        id: d.id,
        file_name: d.file_name,
        byte_size: Number(d.byte_size),
        note: d.note,
        handoff_url: d.handoff_url,
        expired_at: d.expired_at,
        created_at: d.created_at,
        downloadUrl,
      };
    })
  );

  // 2단계(개발) 계약이면 연결된 1단계 확정 디자인 핸드오프 조회
  let designHandoff: { handoff_url: string; handoff_note: string | null; created_at: string } | null = null;
  if (packStage === "development" && project?.blueprint_id) {
    const { data: ho } = await supabase
      .from("design_handoffs")
      .select("handoff_url, handoff_note, created_at")
      .eq("blueprint_id", project.blueprint_id)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (ho) designHandoff = ho;
  }

  const latestDeliverableUrl = deliverables.find((d) => d.handoff_url)?.handoff_url ?? undefined;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-teal-700">
            WorkBridge · 체크포인트 보드 {packStage !== "single" ? `· ${PACK_STAGE_LABELS[packStage]}` : ""}
          </p>
          <h1 className="mt-1 text-2xl font-bold text-wb-ink">{project?.title ?? "프로젝트 진행 보드"}</h1>
          <p className="mt-1 text-sm text-wb-muted">
            카톡방 찾느라 시간 쓰지 마세요. 보고 확인부터 최종 파일까지 여기 다 있어요.
          </p>
        </div>
        <Link
          href={`/contracts/${contract.id}`}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          ← 계약서로 돌아가기
        </Link>
      </div>

      <RetentionBanner
        contractId={contract.id}
        ended={ended}
        logDaysLeft={logDaysLeft}
        deliverableDaysLeft={deliverableDaysLeft}
      />

      {packStage === "development" && designHandoff && (
        <section className="rounded-2xl border border-indigo-200 bg-indigo-50/60 p-5">
          <p className="text-xs font-semibold text-indigo-800">2-빌더 릴레이 · 확정된 디자인 산출물</p>
          <p className="mt-1 text-sm text-indigo-950">
            창업가가 확정한 디자인이에요. 이 시안을 기준으로 개발을 시작해 주세요.
          </p>
          {designHandoff.handoff_note && (
            <p className="mt-2 text-xs text-slate-700">전달 메모: {designHandoff.handoff_note}</p>
          )}
          <a
            href={designHandoff.handoff_url}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-800"
          >
            확정 디자인 시안 열기 <ExternalLink size={13} aria-hidden="true" />
          </a>
        </section>
      )}

      {isClient && packStage === "design" && project?.blueprint_id && active && (
        <DesignHandoffForm contractId={contract.id} defaultUrl={latestDeliverableUrl} />
      )}

      {!isClient && active && <ReportForm contractId={contract.id} />}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-slate-900">진행 보고 &amp; 방향 확정 타임라인</h2>
        <ReportTimeline contractId={contract.id} reports={reports} isClient={isClient} />
      </section>

      <LaunchChecklist
        contractId={contract.id}
        items={(rawChecklists ?? []) as ChecklistItem[]}
        isClient={isClient}
      />

      <DeliverableBox
        contractId={contract.id}
        deliverables={deliverables}
        canUpload={!isClient && active}
      />
    </div>
  );
}
