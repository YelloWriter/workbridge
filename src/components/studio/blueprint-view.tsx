"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  GitBranch,
  History,
  Layers,
  LayoutGrid,
  LayoutTemplate,
  Maximize2,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import {
  decideAiReviewAction,
  decideWireframeAction,
  enrichBlueprintAction,
  updateBlueprintFeaturesAction,
  updateBlueprintPrdAction,
  type StudioActionState,
} from "@/app/studio/actions";
import { DetailModal } from "@/components/ui/detail-modal";
import {
  ActivityDecisionLogTab,
  AiCopilotPanel,
  GuidedStartTodoBar,
} from "./copilot-and-todo";
import {
  formatBlueprintMarkdown,
  LAUNCH_PACKS,
  LAUNCH_PACK_LABELS,
  PERSPECTIVE_LABELS,
  PRIORITY_LABELS,
  summarizeBlueprint,
  type ActivityLogEntry,
  type AiReviewItem,
  type BlueprintFeature,
  type FeaturePriority,
  type PendingProposal,
  type PrdDoc,
  type StoredBlueprint,
  type UserFlowStep,
  type WireframeCard,
  type WireframeStatus,
} from "./blueprint-schema";

type Tab = "prd" | "features" | "userflow" | "wireframe" | "review" | "landing" | "activity";
type PrdSectionKey = "overview" | "problem_solution" | "target_scenarios" | "success_metrics" | "risks";

const PRD_SECTIONS: { key: PrdSectionKey; num: string; label: string; hint: string }[] = [
  { key: "overview", num: "01", label: "제품 개요", hint: "서비스의 핵심 가치와 방향" },
  { key: "problem_solution", num: "02", label: "문제와 해결 방안", hint: "창업가가 해결하려는 페인포인트" },
  { key: "target_scenarios", num: "03", label: "타겟 및 핵심 시나리오", hint: "주요 사용자와 사용 흐름" },
  { key: "success_metrics", num: "04", label: "성공 지표 (KPI)", hint: "출시 후 검증할 핵심 숫자" },
  { key: "risks", num: "05", label: "리스크 및 대응", hint: "사전에 대비할 제약과 대안" },
];

const PRIORITIES: FeaturePriority[] = ["must", "should", "later"];

function won(value: number) {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

function hasRichPrd(prd: PrdDoc | null | undefined): prd is PrdDoc {
  return Boolean(prd && typeof prd === "object" && typeof prd.overview === "string" && prd.overview.trim().length > 0);
}

export function BlueprintView({
  blueprint,
  isOwner,
}: {
  blueprint: StoredBlueprint;
  isOwner: boolean;
}) {
  const initialHasPrd = hasRichPrd(blueprint.prd_doc);
  const [tab, setTab] = useState<Tab>(initialHasPrd ? "prd" : "features");
  const [features, setFeatures] = useState<BlueprintFeature[]>(blueprint.features);
  const [prd, setPrd] = useState<PrdDoc | null>(initialHasPrd ? blueprint.prd_doc! : null);
  const [wireframes, setWireframes] = useState<WireframeCard[]>(blueprint.wireframes ?? []);
  const [reviews, setReviews] = useState<AiReviewItem[]>(blueprint.ai_reviews ?? []);
  const [proposals, setProposals] = useState<PendingProposal[]>(blueprint.pending_proposals ?? []);
  const [activityLogs, setActivityLogs] = useState<ActivityLogEntry[]>(blueprint.activity_logs ?? []);
  const [copied, setCopied] = useState(false);
  const [inlineMsg, setInlineMsg] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Modal states (keep page airy; long details open cleanly in modals)
  const [copilotOpen, setCopilotOpen] = useState(false);
  const [gapsOpen, setGapsOpen] = useState(false);
  const [activePrdKey, setActivePrdKey] = useState<PrdSectionKey | null>(null);
  const [activeFeature, setActiveFeature] = useState<BlueprintFeature | null>(null);
  const [activeFlow, setActiveFlow] = useState<UserFlowStep | null>(null);
  const [activeWireframe, setActiveWireframe] = useState<WireframeCard | null>(null);
  const [activeReview, setActiveReview] = useState<AiReviewItem | null>(null);

  const [featureState, saveFeaturesAction, savingFeatures] = useActionState<StudioActionState, FormData>(
    updateBlueprintFeaturesAction.bind(null, blueprint.id),
    {}
  );
  const [prdState, savePrdAction, savingPrd] = useActionState<StudioActionState, FormData>(
    updateBlueprintPrdAction.bind(null, blueprint.id),
    {}
  );
  const [enrichState, runEnrichAction, enriching] = useActionState<StudioActionState, FormData>(
    enrichBlueprintAction.bind(null, blueprint.id),
    {}
  );

  const userFlows = blueprint.user_flows ?? [];
  const { totalAmount, totalDays } = summarizeBlueprint(features);
  const packInfo = LAUNCH_PACKS.find((p) => p.id === blueprint.launch_pack);
  const designBudget = Math.round((totalAmount * 0.3) / 10000) * 10000;
  const devBudget = Math.max(10000, totalAmount - designBudget);
  const pendingReviews = reviews.filter((r) => r.status === "pending").length;
  const pendingProposalsCount = proposals.filter((p) => p.status === "pending").length;
  const confirmedWireframes = wireframes.filter((w) => w.status === "confirmed").length;
  const openGaps = (prd?.field_gaps ?? []).filter((g) => !g.resolved).length;

  function setPriority(id: string, priority: FeaturePriority) {
    setFeatures((prev) => prev.map((item) => (item.id === id ? { ...item, priority } : item)));
    if (activeFeature?.id === id) setActiveFeature((prev) => (prev ? { ...prev, priority } : prev));
  }

  function updatePrdField<K extends keyof PrdDoc>(key: K, value: PrdDoc[K]) {
    setPrd((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function toggleGapResolved(gapId: string) {
    setPrd((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        field_gaps: prev.field_gaps.map((g) => (g.id === gapId ? { ...g, resolved: !g.resolved } : g)),
      };
    });
  }

  function handleWireframeDecision(wfId: string, status: WireframeStatus) {
    setWireframes((prev) => prev.map((w) => (w.id === wfId ? { ...w, status } : w)));
    if (activeWireframe?.id === wfId) setActiveWireframe((prev) => (prev ? { ...prev, status } : prev));
    startTransition(async () => {
      const res = await decideWireframeAction(blueprint.id, wfId, status);
      setInlineMsg(res.error ?? res.success ?? null);
    });
  }

  function handleReviewDecision(reviewId: string, decision: "approved" | "discarded") {
    const target = reviews.find((r) => r.id === reviewId);
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, status: decision } : r)));
    if (activeReview?.id === reviewId) setActiveReview((prev) => (prev ? { ...prev, status: decision } : prev));
    if (decision === "approved" && target && prd) {
      const note = `[${target.perspective.toUpperCase()} · ${target.title}] ${target.suggestion}`;
      const prevNotes = prd.approved_notes ?? [];
      if (!prevNotes.includes(note)) setPrd({ ...prd, approved_notes: [...prevNotes, note] });
    }
    startTransition(async () => {
      const res = await decideAiReviewAction(blueprint.id, reviewId, decision);
      setInlineMsg(res.error ?? res.success ?? null);
    });
  }

  function handleProposalResolved(prop: PendingProposal, decision: "approved" | "rejected") {
    setProposals((prev) => prev.map((p) => (p.id === prop.id ? { ...p, status: decision } : p)));
    if (decision === "approved") {
      if (prop.target_type === "prd_note" && prop.prd_note && prd) {
        const note = `[코파일럿 · ${prop.title}] ${prop.prd_note}`;
        const prevNotes = prd.approved_notes ?? [];
        if (!prevNotes.includes(note)) setPrd({ ...prd, approved_notes: [...prevNotes, note] });
      } else if (prop.target_type === "feature_add" && prop.feature) {
        setFeatures((prev) => [...prev, prop.feature!].slice(0, 12));
      } else if (prop.target_type === "feature_priority" && prop.target_feature_id && prop.new_priority) {
        setFeatures((prev) =>
          prev.map((f) => (f.id === prop.target_feature_id ? { ...f, priority: prop.new_priority! } : f))
        );
      } else if (prop.target_type === "wireframe_add" && prop.wireframe) {
        setWireframes((prev) => [...prev, prop.wireframe!].slice(0, 10));
      }
      setActivityLogs((prev) => [
        {
          id: `local_${Date.now()}`,
          decision_code: `D-${String(prev.filter((l) => l.decision_code).length + 1).padStart(2, "0")}`,
          actor: "founder",
          event_type: "copilot.proposal_approved",
          summary: `AI 코파일럿 제안 '${prop.title}'을(를) 승인해 기획서에 반영했습니다.`,
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
    }
  }

  function getLiveBlueprint(): StoredBlueprint {
    return {
      ...blueprint,
      features,
      prd_doc: prd,
      wireframes,
      ai_reviews: reviews,
      pending_proposals: proposals,
      activity_logs: activityLogs,
      total_amount: totalAmount,
      estimated_days: totalDays,
    };
  }

  async function handleCopyMarkdown() {
    await navigator.clipboard.writeText(formatBlueprintMarkdown(getLiveBlueprint()));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleDownloadMarkdown() {
    const md = formatBlueprintMarkdown(getLiveBlueprint());
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `workbridge-prd-${blueprint.id.slice(0, 8)}.md`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const activePrdMeta = activePrdKey ? PRD_SECTIONS.find((s) => s.key === activePrdKey) : null;

  return (
    <div className="space-y-6">
      {/* Compact Warm Cream Hero Card */}
      <section className="wb-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-wb-coral px-3 py-1 text-white">
            {LAUNCH_PACK_LABELS[blueprint.launch_pack]}
          </span>
          <span className="rounded-full border border-wb-line bg-white px-3 py-1 text-wb-ink">
            {blueprint.category}
          </span>
          {packInfo?.defaultRelay && (
            <span className="rounded-full bg-wb-forest px-3 py-1 text-white">
              2-빌더 릴레이 지원
            </span>
          )}
        </div>

        <h1 className="mt-3.5 text-2xl font-bold tracking-tight text-wb-ink sm:text-3xl">{blueprint.title}</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-wb-muted">{blueprint.summary}</p>

        {/* 4 Clean KPI Metric Cards */}
        <dl className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="wb-card px-4 py-3.5">
            <dt className="text-[11px] font-medium text-wb-muted">예상 총 견적 (Must+Should)</dt>
            <dd className="mt-1 text-lg font-bold text-wb-ink">{won(totalAmount)}</dd>
          </div>
          <div className="wb-card px-4 py-3.5">
            <dt className="text-[11px] font-medium text-wb-muted">예상 개발 기간</dt>
            <dd className="mt-1 text-lg font-bold text-wb-ink">약 {totalDays}일</dd>
          </div>
          <div className="wb-card px-4 py-3.5">
            <dt className="text-[11px] font-medium text-wb-muted">화면 확정 · AI 검토</dt>
            <dd className="mt-1 text-sm font-bold text-wb-ink">
              확정 {confirmedWireframes}/{wireframes.length} · 대기 {pendingReviews}건
            </dd>
          </div>
          <div className="wb-card px-4 py-3.5">
            <dt className="text-[11px] font-medium text-wb-muted">추천 기술 스택</dt>
            <dd className="mt-1.5 flex flex-wrap gap-1">
              {blueprint.recommended_skills.slice(0, 4).map((skill) => (
                <span key={skill} className="rounded-full bg-wb-cream px-2 py-0.5 text-[11px] font-medium text-wb-ink">
                  {skill}
                </span>
              ))}
            </dd>
          </div>
        </dl>

        {/* Primary Action Bar */}
        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Link
            href={`/projects/new?blueprint=${blueprint.id}`}
            className="inline-flex items-center gap-2 rounded-full bg-wb-coral px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-wb-coral-hover"
          >
            이 기획서로 프로젝트 열기 <ArrowRight size={15} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setCopilotOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-wb-forest px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1e231f]"
          >
            <Bot size={15} aria-hidden="true" />
            AI PM 코파일럿
            {pendingProposalsCount > 0 && (
              <span className="rounded-full bg-wb-coral px-2 py-0.5 text-[11px] font-bold text-white">
                {pendingProposalsCount}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => void handleCopyMarkdown()}
            className="inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-white px-4 py-2.5 text-xs font-semibold text-wb-ink transition hover:bg-wb-cream"
          >
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? "SSOT 복사됨" : "SSOT 마크다운 복사"}
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-white px-4 py-2.5 text-xs font-semibold text-wb-ink transition hover:bg-wb-cream"
          >
            <Download size={14} aria-hidden="true" />
            .md 저장
          </button>
        </div>

        {!prd && isOwner && (
          <form action={runEnrichAction} className="mt-5 rounded-2xl border border-amber-200 bg-amber-50/80 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs leading-5 text-amber-950">
                이전 버전 기획안이에요. 클릭 한 번으로 <strong>PRD · 유저플로우 · 와이어프레임 · 5대 관점 AI 검토</strong>를 자동 보강할 수 있어요.
              </p>
              <button
                type="submit"
                disabled={enriching}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-950 disabled:opacity-60"
              >
                <Sparkles size={13} aria-hidden="true" />
                {enriching ? "보강 중…" : "AI 기획서 보강하기"}
              </button>
            </div>
            {enrichState.error && <p className="mt-2 text-xs text-rose-700">{enrichState.error}</p>}
            {enrichState.success && <p className="mt-2 text-xs text-wb-coral">{enrichState.success}</p>}
          </form>
        )}
      </section>

      {inlineMsg && (
        <p className="rounded-2xl border border-[#f8cbc0] bg-[#fff4f1] px-4 py-3 text-xs font-semibold text-wb-ink">
          {inlineMsg}
        </p>
      )}

      {prd && (
        <GuidedStartTodoBar
          blueprintId={blueprint.id}
          openGaps={openGaps}
          pendingReviews={pendingReviews}
          pendingProposals={pendingProposalsCount}
          confirmedWireframes={confirmedWireframes}
          totalWireframes={wireframes.length}
          onJumpTab={(nextTab) => setTab(nextTab)}
        />
      )}

      {/* Clean Pill Tab Bar */}
      <div className="flex flex-wrap gap-2 border-b border-wb-line pb-3" role="tablist">
        <TabBtn active={tab === "prd"} onClick={() => setTab("prd")}>
          <FileText size={14} aria-hidden="true" /> ① PRD
          {openGaps > 0 && <span className="ml-1 rounded-full bg-amber-100 px-1.5 text-[11px] text-amber-900">{openGaps}</span>}
        </TabBtn>
        <TabBtn active={tab === "features"} onClick={() => setTab("features")}>
          <Layers size={14} aria-hidden="true" /> ② 기능명세서 ({features.length})
        </TabBtn>
        <TabBtn active={tab === "userflow"} onClick={() => setTab("userflow")}>
          <GitBranch size={14} aria-hidden="true" /> ③ 유저플로우 ({userFlows.length})
        </TabBtn>
        <TabBtn active={tab === "wireframe"} onClick={() => setTab("wireframe")}>
          <LayoutGrid size={14} aria-hidden="true" /> ④ 와이어프레임 ({confirmedWireframes}/{wireframes.length})
        </TabBtn>
        <TabBtn active={tab === "review"} onClick={() => setTab("review")}>
          <ShieldCheck size={14} aria-hidden="true" /> ⑤ AI 검토
          {pendingReviews > 0 && <span className="ml-1 rounded-full bg-[#fde5df] px-1.5 text-[11px] text-wb-coral">{pendingReviews}</span>}
        </TabBtn>
        <TabBtn active={tab === "landing"} onClick={() => setTab("landing")}>
          <LayoutTemplate size={14} aria-hidden="true" /> ⑥ 랜딩 초안
        </TabBtn>
        <TabBtn active={tab === "activity"} onClick={() => setTab("activity")}>
          <History size={14} aria-hidden="true" /> ⑦ 결정 이력 ({activityLogs.length})
        </TabBtn>
      </div>

      {/* TAB 1: PRD Card Grid + Modal Editor */}
      {tab === "prd" && (
        <section className="space-y-5">
          {!prd ? (
            <div className="wb-surface p-6 text-sm text-wb-muted">
              아직 상세 PRD가 없습니다. 상단에서 <strong>AI 기획서 보강하기</strong>를 실행해 주세요.
            </div>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {/* Compact AI Gaps Trigger Card */}
                {prd.field_gaps.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setGapsOpen(true)}
                    className="wb-card-interactive flex flex-col justify-between border-amber-200 bg-amber-50/60 p-5 text-left"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-200/80 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                          <AlertTriangle size={12} aria-hidden="true" /> AI 빈칸 진단
                        </span>
                        <span className="text-xs font-bold text-amber-900">{openGaps}건 남음</span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-wb-ink">놓치기 쉬운 조건 미리 확인</h3>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-wb-muted">
                        {prd.field_gaps[0]?.question}
                      </p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-amber-950">
                      진단 카드 열어 확인하기 <Maximize2 size={12} aria-hidden="true" />
                    </span>
                  </button>
                )}

                {/* 5 Clean PRD Summary Cards -> Click opens Detail/Edit Modal */}
                {PRD_SECTIONS.map((sec) => (
                  <button
                    key={sec.key}
                    type="button"
                    onClick={() => setActivePrdKey(sec.key)}
                    className="wb-card-interactive flex flex-col justify-between p-5 text-left"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[11px] font-bold text-wb-coral">
                          PRD {sec.num}
                        </span>
                        <span className="text-[11px] text-wb-muted">{sec.hint}</span>
                      </div>
                      <h3 className="mt-3 text-base font-bold text-wb-ink">{sec.label}</h3>
                      <p className="mt-1.5 line-clamp-3 text-xs leading-5 text-wb-muted">{prd[sec.key]}</p>
                    </div>
                    <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-wb-coral">
                      {isOwner ? "자세히 보기 · 편집" : "자세히 보기"} <Maximize2 size={12} aria-hidden="true" />
                    </span>
                  </button>
                ))}
              </div>

              {/* Roles & Environment Summary Strip */}
              <div className="wb-card flex flex-wrap items-center justify-between gap-4 p-5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-wb-muted">사용자 역할:</span>
                  {prd.user_roles.map((r) => (
                    <span key={r} className="rounded-full bg-wb-cream px-2.5 py-1 font-medium text-wb-ink">{r}</span>
                  ))}
                  <span className="ml-2 font-semibold text-wb-muted">기기 환경:</span>
                  <span className="rounded-full bg-wb-cream px-2.5 py-1 font-medium text-wb-ink">{prd.device_env}</span>
                </div>
                {prd.approved_notes && prd.approved_notes.length > 0 && (
                  <span className="rounded-full bg-[#fff4f1] px-3 py-1 font-semibold text-wb-coral">
                    승인된 AI 보완 {prd.approved_notes.length}건 반영됨
                  </span>
                )}
              </div>
            </>
          )}
        </section>
      )}

      {/* TAB 2: Feature Spec 2-Column Card Grid + Detail Modal */}
      {tab === "features" && (
        <section className="space-y-5">
          <div className="wb-surface flex flex-wrap items-center justify-between gap-4 p-5">
            <div>
              <p className="text-sm font-bold text-wb-ink">2-빌더 릴레이 예상 예산 분배 · 합계 {won(totalAmount)}</p>
              <p className="mt-1 text-xs text-wb-muted">
                1단계 디자인(30%): <strong className="text-wb-ink">{won(designBudget)}</strong> → 창업가 확정 후 2단계 개발(70%): <strong className="text-wb-ink">{won(devBudget)}</strong>
              </p>
            </div>
            {isOwner && (
              <form action={saveFeaturesAction} className="flex items-center gap-2">
                <input type="hidden" name="features_json" value={JSON.stringify(features)} />
                <button
                  type="submit"
                  disabled={savingFeatures}
                  className="rounded-full bg-wb-forest px-4 py-2 text-xs font-semibold text-white hover:bg-[#1e231f] disabled:opacity-60"
                >
                  {savingFeatures ? "저장 중…" : "우선순위 · 견적 저장"}
                </button>
              </form>
            )}
          </div>
          {(featureState.error || featureState.success) && (
            <p className={`text-xs font-semibold ${featureState.error ? "text-rose-700" : "text-wb-coral"}`}>
              {featureState.error ?? featureState.success}
            </p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            {features.map((feature, idx) => (
              <article key={feature.id} className="wb-card-interactive flex flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-wb-forest px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                        {feature.req_code || `F-${String(idx + 1).padStart(2, "0")}`}
                      </span>
                      <span className="text-xs font-semibold text-wb-coral">
                        {won(feature.unit_price)} · {feature.estimated_days}일
                      </span>
                    </div>
                    {isOwner ? (
                      <div className="flex gap-1">
                        {PRIORITIES.map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setPriority(feature.id, p)}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase transition ${
                              feature.priority === p
                                ? p === "must"
                                  ? "bg-wb-coral text-white"
                                  : p === "should"
                                    ? "bg-amber-600 text-white"
                                    : "bg-wb-muted text-white"
                                : "bg-wb-cream text-wb-muted hover:text-wb-ink"
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    ) : (
                      <span className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[11px] font-semibold text-wb-ink">
                        {PRIORITY_LABELS[feature.priority]}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 text-base font-bold text-wb-ink">{feature.name}</h3>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-wb-muted">{feature.description}</p>
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-wb-line pt-3">
                  <span className="truncate text-[11px] text-wb-muted max-w-[65%]">{feature.scope}</span>
                  <button
                    type="button"
                    onClick={() => setActiveFeature(feature)}
                    className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-wb-coral hover:underline"
                  >
                    상세 명세 <Maximize2 size={12} aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* TAB 3: User Flow Card Grid + Modal */}
      {tab === "userflow" && (
        <section>
          {userFlows.length === 0 ? (
            <div className="wb-surface p-6 text-sm text-wb-muted">아직 유저플로우가 없습니다.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {userFlows.map((step) => (
                <button
                  key={step.id}
                  type="button"
                  onClick={() => setActiveFlow(step)}
                  className="wb-card-interactive flex flex-col justify-between p-5 text-left"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-wb-coral text-xs font-bold text-white">
                        {step.step_order}
                      </span>
                      <span className="text-[11px] font-medium text-wb-muted">STEP 0{step.step_order}</span>
                    </div>
                    <h3 className="mt-3 text-base font-bold text-wb-ink">{step.screen_name}</h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-wb-muted">{step.user_action}</p>
                  </div>
                  <span className="mt-4 inline-flex items-center gap-1 border-t border-wb-line pt-3 text-xs font-semibold text-wb-coral">
                    응답 · 예외 분기 보기 <Maximize2 size={12} aria-hidden="true" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: Wireframe Storyboard 3-Column Cards + Modal */}
      {tab === "wireframe" && (
        <section>
          {wireframes.length === 0 ? (
            <div className="wb-surface p-6 text-sm text-wb-muted">아직 와이어프레임이 없습니다.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {wireframes.map((wf) => (
                <article key={wf.id} className="wb-card-interactive flex flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[10px] font-bold uppercase text-wb-ink">
                        {wf.layout_type}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          wf.status === "confirmed"
                            ? "bg-emerald-50 text-emerald-800"
                            : wf.status === "rejected"
                              ? "bg-rose-50 text-rose-700"
                              : "bg-wb-cream text-wb-muted"
                        }`}
                      >
                        {wf.status === "confirmed" ? "확정됨 ✓" : wf.status === "rejected" ? "수정 필요" : "초안"}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-wb-ink">{wf.screen_name}</h3>
                    <div
                      onClick={() => setActiveWireframe(wf)}
                      className="mt-3 cursor-pointer space-y-1.5 rounded-xl border border-dashed border-wb-line bg-wb-cream/70 p-3"
                    >
                      <div className="truncate rounded-md bg-wb-forest px-2.5 py-1.5 text-[11px] font-semibold text-white">
                        {wf.header}
                      </div>
                      {wf.blocks.slice(0, 2).map((block, i) => (
                        <div key={i} className="truncate rounded-md bg-white px-2.5 py-1.5 text-[11px] text-wb-muted border border-wb-line/80">
                          {block}
                        </div>
                      ))}
                      <div className="rounded-md bg-wb-coral px-2.5 py-1 text-center text-[11px] font-semibold text-white">
                        {wf.primary_cta}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 pt-1">
                    {isOwner && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleWireframeDecision(wf.id, "confirmed")}
                        className="flex-1 rounded-full bg-wb-coral px-3 py-2 text-xs font-semibold text-white hover:bg-wb-coral-hover disabled:opacity-60"
                      >
                        화면 확정
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveWireframe(wf)}
                      className="rounded-full border border-wb-line bg-white px-3.5 py-2 text-xs font-semibold text-wb-ink hover:bg-wb-cream"
                    >
                      확대 보기
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: 5-Perspective AI Review 2-Column Cards + Modal */}
      {tab === "review" && (
        <section className="space-y-4">
          {reviews.length === 0 ? (
            <div className="wb-surface p-6 text-sm text-wb-muted">아직 AI 기획 검토 내역이 없습니다.</div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {reviews.map((rev) => (
                <article key={rev.id} className="wb-card-interactive flex flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-wb-forest px-2.5 py-0.5 text-[11px] font-semibold text-white">
                        {PERSPECTIVE_LABELS[rev.perspective]}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          rev.status === "approved"
                            ? "bg-emerald-50 text-emerald-800"
                            : rev.status === "discarded"
                              ? "bg-wb-cream text-wb-muted"
                              : "bg-[#fff4f1] text-wb-coral"
                        }`}
                      >
                        {rev.status === "approved" ? "승인·PRD 반영됨" : rev.status === "discarded" ? "무시됨" : `중요도 ${rev.severity.toUpperCase()}`}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-bold text-wb-ink">{rev.title}</h3>
                    <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-wb-muted">{rev.issue}</p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-wb-line pt-3">
                    {isOwner && rev.status === "pending" ? (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleReviewDecision(rev.id, "approved")}
                        className="rounded-full bg-wb-coral px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-wb-coral-hover disabled:opacity-60"
                      >
                        제안 승인 (PRD에 반영)
                      </button>
                    ) : (
                      <span className="text-[11px] text-wb-muted">대상: {rev.target_section}</span>
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveReview(rev)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-wb-ink hover:text-wb-coral"
                    >
                      상세 보기 <Maximize2 size={12} aria-hidden="true" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 6: Landing Page Draft */}
      {tab === "landing" && (
        <section className="space-y-5">
          <div className="rounded-3xl bg-wb-forest p-7 text-white sm:p-10">
            <p className="text-xs font-semibold uppercase tracking-wide text-[#f1a896]">수요 검증용 랜딩페이지 초안</p>
            <h2 className="mt-3 text-2xl font-bold leading-tight sm:text-3xl">{blueprint.landing_draft.headline}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-white/75">{blueprint.landing_draft.subheadline}</p>
            <span className="mt-6 inline-flex rounded-full bg-wb-coral px-6 py-2.5 text-sm font-semibold text-white">
              {blueprint.landing_draft.cta_label}
            </span>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {blueprint.landing_draft.sections.map((sec, idx) => (
              <div key={idx} className="wb-card p-5">
                <p className="text-[11px] font-bold text-wb-coral">SECTION 0{idx + 1}</p>
                <h3 className="mt-1.5 text-base font-bold text-wb-ink">{sec.title}</h3>
                <p className="mt-2 text-xs leading-6 text-wb-muted">{sec.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 7: Activity & Decision Log */}
      {tab === "activity" && <ActivityDecisionLogTab logs={activityLogs} />}

      {/* ================= MODALS (Long Details & Interactive Editing) ================= */}

      {/* 1. AI PM Copilot Modal */}
      <DetailModal
        open={copilotOpen}
        onClose={() => setCopilotOpen(false)}
        title="AI PM 코파일럿"
        subtitle="자연어로 수정·추가를 요청하면 AI가 바로 덮어쓰지 않고 대기 제안으로 먼저 보여드려요."
        maxWidth="max-w-3xl"
      >
        <AiCopilotPanel
          blueprintId={blueprint.id}
          initialProposals={proposals}
          isOwner={isOwner}
          onProposalResolved={handleProposalResolved}
        />
      </DetailModal>

      {/* 2. AI Field Gaps Modal */}
      <DetailModal
        open={gapsOpen && Boolean(prd)}
        onClose={() => setGapsOpen(false)}
        title="AI 빈칸 · 누락 조건 진단"
        subtitle="빌더가 작업 중 되묻기 쉬운 조건을 미리 확인해 두세요."
        footer={
          isOwner && prd ? (
            <form action={savePrdAction}>
              <input type="hidden" name="prd_json" value={JSON.stringify(prd)} />
              <button
                type="submit"
                disabled={savingPrd}
                className="rounded-full bg-wb-coral px-5 py-2.5 text-xs font-semibold text-white hover:bg-wb-coral-hover"
              >
                {savingPrd ? "저장 중…" : "확인 상태 저장"}
              </button>
            </form>
          ) : undefined
        }
      >
        {prd && (
          <ul className="space-y-3">
            {prd.field_gaps.map((gap) => (
              <li key={gap.id} className="wb-card p-4 text-xs">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 font-semibold text-amber-950">
                      {gap.field}
                    </span>
                    <p className="font-bold text-wb-ink">{gap.question}</p>
                    <p className="text-wb-muted">AI 추천안: {gap.suggestion}</p>
                  </div>
                  {isOwner && (
                    <button
                      type="button"
                      onClick={() => toggleGapResolved(gap.id)}
                      className={`shrink-0 rounded-full border px-3 py-1.5 font-semibold ${
                        gap.resolved
                          ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                          : "border-wb-line bg-white text-wb-ink hover:bg-wb-cream"
                      }`}
                    >
                      {gap.resolved ? "확인 완료 ✓" : "확인함"}
                    </button>
                  )}
                </div>
              </li>
            ))}
            {prdState.success && <p className="text-xs font-semibold text-wb-coral">{prdState.success}</p>}
          </ul>
        )}
      </DetailModal>

      {/* 3. PRD Section Detail & Edit Modal */}
      <DetailModal
        open={Boolean(activePrdKey && activePrdMeta && prd)}
        onClose={() => setActivePrdKey(null)}
        title={activePrdMeta ? `${activePrdMeta.num}. ${activePrdMeta.label}` : ""}
        subtitle={activePrdMeta?.hint}
        footer={
          isOwner && prd ? (
            <form action={savePrdAction} className="flex items-center gap-3">
              <input type="hidden" name="prd_json" value={JSON.stringify(prd)} />
              {prdState.success && <span className="text-xs font-semibold text-wb-coral">{prdState.success}</span>}
              <button
                type="submit"
                disabled={savingPrd}
                className="rounded-full bg-wb-coral px-5 py-2.5 text-xs font-semibold text-white hover:bg-wb-coral-hover"
              >
                {savingPrd ? "저장 중…" : "PRD 저장"}
              </button>
            </form>
          ) : undefined
        }
      >
        {activePrdKey && prd && (
          <div className="space-y-4">
            <textarea
              rows={7}
              value={prd[activePrdKey]}
              disabled={!isOwner}
              onChange={(e) => updatePrdField(activePrdKey, e.target.value)}
              className="w-full rounded-2xl border border-wb-line bg-white p-4 text-sm leading-6 text-wb-ink focus:border-wb-coral focus:outline-2 focus:outline-wb-coral/25 disabled:bg-wb-cream"
            />
            {prd.approved_notes && prd.approved_notes.length > 0 && (
              <div className="wb-surface p-4">
                <p className="text-xs font-bold text-wb-ink">승인된 AI 보완 결정 사항</p>
                <ul className="mt-2 space-y-1 text-xs text-wb-muted">
                  {prd.approved_notes.map((n) => (
                    <li key={n}>• {n}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </DetailModal>

      {/* 4. Feature Spec Detail Modal */}
      <DetailModal
        open={Boolean(activeFeature)}
        onClose={() => setActiveFeature(null)}
        title={activeFeature?.name ?? ""}
        subtitle={activeFeature ? `${won(activeFeature.unit_price)} · 약 ${activeFeature.estimated_days}일` : undefined}
        badge={
          activeFeature && (
            <>
              <span className="rounded-full bg-wb-forest px-2.5 py-0.5 font-mono text-[11px] font-bold text-white">
                {activeFeature.req_code || activeFeature.id}
              </span>
              <span className="rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-[11px] font-semibold text-wb-coral">
                {PRIORITY_LABELS[activeFeature.priority]}
              </span>
            </>
          )
        }
      >
        {activeFeature && (
          <div className="space-y-4 text-sm">
            <div className="wb-card p-4">
              <p className="text-xs font-semibold text-wb-muted">기능 설명</p>
              <p className="mt-1.5 leading-6 text-wb-ink">{activeFeature.description}</p>
            </div>
            <div className="wb-card p-4">
              <p className="text-xs font-semibold text-wb-muted">개발 범위 및 견적 산정 근거</p>
              <p className="mt-1.5 text-xs leading-6 text-wb-ink">{activeFeature.scope}</p>
              <p className="mt-2 text-xs text-wb-muted">산정 근거: {activeFeature.basis}</p>
            </div>
            <dl className="grid gap-3 sm:grid-cols-3 text-xs">
              <div className="wb-surface p-3.5">
                <dt className="font-bold text-wb-ink">선행 조건</dt>
                <dd className="mt-1 leading-5 text-wb-muted">{activeFeature.precondition || "없음"}</dd>
              </div>
              <div className="wb-surface p-3.5">
                <dt className="font-bold text-wb-ink">입력 · 저장 데이터</dt>
                <dd className="mt-1 leading-5 text-wb-muted">{activeFeature.data_inputs || "없음"}</dd>
              </div>
              <div className="wb-surface p-3.5">
                <dt className="font-bold text-wb-ink">예외 처리</dt>
                <dd className="mt-1 leading-5 text-wb-muted">{activeFeature.edge_cases || "없음"}</dd>
              </div>
            </dl>
          </div>
        )}
      </DetailModal>

      {/* 5. User Flow Step Detail Modal */}
      <DetailModal
        open={Boolean(activeFlow)}
        onClose={() => setActiveFlow(null)}
        title={activeFlow ? `STEP ${activeFlow.step_order}. ${activeFlow.screen_name}` : ""}
      >
        {activeFlow && (
          <div className="space-y-3 text-sm">
            <div className="wb-card p-4">
              <p className="text-xs font-bold text-wb-muted">사용자 행동</p>
              <p className="mt-1.5 leading-6 text-wb-ink">{activeFlow.user_action}</p>
            </div>
            <div className="wb-surface p-4">
              <p className="text-xs font-bold text-wb-coral">시스템 응답</p>
              <p className="mt-1.5 leading-6 text-wb-ink">{activeFlow.system_response}</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4">
              <p className="text-xs font-bold text-amber-950">예외 분기 (Edge Case)</p>
              <p className="mt-1.5 leading-6 text-amber-950">{activeFlow.edge_case}</p>
            </div>
          </div>
        )}
      </DetailModal>

      {/* 6. Wireframe Preview & Confirm Modal */}
      <DetailModal
        open={Boolean(activeWireframe)}
        onClose={() => setActiveWireframe(null)}
        title={activeWireframe?.screen_name ?? ""}
        subtitle={activeWireframe ? `레이아웃: ${activeWireframe.layout_type.toUpperCase()}` : undefined}
        footer={
          isOwner && activeWireframe ? (
            <>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleWireframeDecision(activeWireframe.id, "rejected")}
                className="inline-flex items-center gap-1 rounded-full border border-wb-line bg-white px-4 py-2 text-xs font-semibold text-wb-ink hover:bg-wb-cream"
              >
                <XCircle size={13} aria-hidden="true" /> 수정 필요
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleWireframeDecision(activeWireframe.id, "confirmed")}
                className="inline-flex items-center gap-1 rounded-full bg-wb-coral px-5 py-2 text-xs font-semibold text-white hover:bg-wb-coral-hover"
              >
                <CheckCircle2 size={13} aria-hidden="true" /> 화면 확정
              </button>
            </>
          ) : undefined
        }
      >
        {activeWireframe && (
          <div className="space-y-3 rounded-2xl border-2 border-dashed border-wb-line bg-wb-cream/60 p-5">
            <div className="rounded-xl bg-wb-forest px-4 py-3 text-sm font-bold text-white">
              {activeWireframe.header}
            </div>
            {activeWireframe.blocks.map((block, i) => (
              <div key={i} className="wb-card px-4 py-3.5 text-sm text-wb-ink">
                <span className="mr-2 text-xs font-bold text-wb-coral">0{i + 1}</span>
                {block}
              </div>
            ))}
            <div className="rounded-full bg-wb-coral px-4 py-3 text-center text-sm font-bold text-white">
              {activeWireframe.primary_cta}
            </div>
          </div>
        )}
      </DetailModal>

      {/* 7. AI Review Detail & Approve Modal */}
      <DetailModal
        open={Boolean(activeReview)}
        onClose={() => setActiveReview(null)}
        title={activeReview?.title ?? ""}
        badge={
          activeReview && (
            <span className="rounded-full bg-wb-forest px-2.5 py-0.5 text-[11px] font-semibold text-white">
              {PERSPECTIVE_LABELS[activeReview.perspective]}
            </span>
          )
        }
        footer={
          isOwner && activeReview && activeReview.status === "pending" ? (
            <>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleReviewDecision(activeReview.id, "discarded")}
                className="rounded-full border border-wb-line bg-white px-4 py-2 text-xs font-semibold text-wb-ink hover:bg-wb-cream"
              >
                무시
              </button>
              <button
                type="button"
                disabled={isPending}
                onClick={() => handleReviewDecision(activeReview.id, "approved")}
                className="rounded-full bg-wb-coral px-5 py-2 text-xs font-semibold text-white hover:bg-wb-coral-hover"
              >
                제안 승인 (PRD에 반영)
              </button>
            </>
          ) : undefined
        }
      >
        {activeReview && (
          <div className="space-y-4 text-sm">
            <div className="wb-card p-4">
              <p className="text-xs font-bold text-wb-muted">진단 내용 (대상: {activeReview.target_section})</p>
              <p className="mt-1.5 leading-6 text-wb-ink">{activeReview.issue}</p>
            </div>
            <div className="rounded-2xl border border-[#f8cbc0] bg-[#fff4f1] p-4">
              <p className="text-xs font-bold text-wb-coral">AI 보완 제안</p>
              <p className="mt-1.5 leading-6 text-wb-ink">{activeReview.suggestion}</p>
            </div>
          </div>
        )}
      </DetailModal>
    </div>
  );
}

function TabBtn({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
        active
          ? "bg-wb-forest text-white shadow-xs"
          : "border border-wb-line bg-white text-wb-ink hover:bg-wb-cream"
      }`}
    >
      {children}
    </button>
  );
}
