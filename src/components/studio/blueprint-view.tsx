"use client";

import Link from "next/link";
import { useActionState, useState, useTransition } from "react";
import {
  AlertTriangle,
  ArrowRight,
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
  type WireframeCard,
  type WireframeStatus,
} from "./blueprint-schema";

type Tab = "prd" | "features" | "userflow" | "wireframe" | "review" | "landing" | "activity";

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

  function setPriority(id: string, priority: FeaturePriority) {
    setFeatures((prev) => prev.map((item) => (item.id === id ? { ...item, priority } : item)));
  }

  function updatePrdField<K extends keyof PrdDoc>(key: K, value: PrdDoc[K]) {
    setPrd((prev) => (prev ? { ...prev, [key]: value } : prev));
  }

  function toggleGapResolved(gapId: string) {
    setPrd((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        field_gaps: prev.field_gaps.map((g) =>
          g.id === gapId ? { ...g, resolved: !g.resolved } : g
        ),
      };
    });
  }

  function handleWireframeDecision(wfId: string, status: WireframeStatus) {
    setWireframes((prev) => prev.map((w) => (w.id === wfId ? { ...w, status } : w)));
    startTransition(async () => {
      const res = await decideWireframeAction(blueprint.id, wfId, status);
      setInlineMsg(res.error ?? res.success ?? null);
    });
  }

  function handleReviewDecision(reviewId: string, decision: "approved" | "discarded") {
    const target = reviews.find((r) => r.id === reviewId);
    setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, status: decision } : r)));
    if (decision === "approved" && target && prd) {
      const note = `[${target.perspective.toUpperCase()} · ${target.title}] ${target.suggestion}`;
      const prevNotes = prd.approved_notes ?? [];
      if (!prevNotes.includes(note)) {
        setPrd({ ...prd, approved_notes: [...prevNotes, note] });
      }
    }
    startTransition(async () => {
      const res = await decideAiReviewAction(blueprint.id, reviewId, decision);
      setInlineMsg(res.error ?? res.success ?? null);
    });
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
    const md = formatBlueprintMarkdown(getLiveBlueprint());
    await navigator.clipboard.writeText(md);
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

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-teal-200 bg-teal-50/50 p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
          <span className="rounded-full bg-teal-800 px-3 py-1 text-white">
            {LAUNCH_PACK_LABELS[blueprint.launch_pack]}
          </span>
          <span className="rounded-full bg-white px-3 py-1 text-slate-700 border border-slate-200">
            {blueprint.category}
          </span>
          {packInfo?.defaultRelay && (
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-indigo-800">
              디자이너 → 개발자 2-빌더 릴레이 지원
            </span>
          )}
          <span className="rounded-full bg-white px-3 py-1 text-teal-800 border border-teal-200">
            SSOT AI 기획서
          </span>
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{blueprint.title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-700">{blueprint.summary}</p>

        <dl className="mt-6 grid gap-4 rounded-xl bg-white p-4 border border-slate-200 sm:grid-cols-4">
          <div>
            <dt className="text-xs text-slate-500">예상 총 견적 (Must+Should)</dt>
            <dd className="mt-1 text-lg font-bold text-slate-900">{won(totalAmount)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">예상 개발 기간</dt>
            <dd className="mt-1 text-lg font-bold text-slate-900">약 {totalDays}일</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">스토리보드 확정 / AI 검토</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-900">
              화면 {confirmedWireframes}/{wireframes.length} 확정 · 검토 {pendingReviews}건 대기
            </dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">추천 기술 스택</dt>
            <dd className="mt-1 flex flex-wrap gap-1">
              {blueprint.recommended_skills.map((skill) => (
                <span key={skill} className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                  {skill}
                </span>
              ))}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <Link
            href={`/projects/new?blueprint=${blueprint.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900"
          >
            이 기획서로 프로젝트 열기 <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => void handleCopyMarkdown()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
            {copied ? "SSOT 마크다운 복사됨" : "SSOT 마크다운 복사"}
          </button>
          <button
            type="button"
            onClick={handleDownloadMarkdown}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <Download size={15} aria-hidden="true" />
            기획서(.md) 다운로드
          </button>
          <Link
            href="/studio"
            className="inline-flex items-center rounded-xl border border-slate-200 bg-white/80 px-4 py-3 text-sm font-medium text-slate-700 hover:bg-white"
          >
            새 아이디어
          </Link>
        </div>

        {!prd && isOwner && (
          <form action={runEnrichAction} className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs leading-5 text-amber-950">
                이전 버전으로 생성된 기획안이에요. 클릭 한 번으로 <strong>PRD(빈칸 진단) · 유저플로우 · 와이어프레임 · 5대 관점 AI 기획 검토</strong>를 자동 생성해 붙일 수 있어요.
              </p>
              <button
                type="submit"
                disabled={enriching}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-amber-900 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-950 disabled:opacity-60"
              >
                <Sparkles size={13} aria-hidden="true" />
                {enriching ? "AI 기획서 보강 중…" : "AI PRD · 플로우 · 와이어프레임 보강하기"}
              </button>
            </div>
            {enrichState.error && <p className="mt-2 text-xs text-red-700">{enrichState.error}</p>}
            {enrichState.success && <p className="mt-2 text-xs text-teal-800">{enrichState.success}</p>}
          </form>
        )}
      </section>

      {inlineMsg && (
        <p className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-900">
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

      <AiCopilotPanel
        blueprintId={blueprint.id}
        initialProposals={proposals}
        isOwner={isOwner}
        onProposalResolved={handleProposalResolved}
      />

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist">
        <TabBtn active={tab === "prd"} onClick={() => setTab("prd")}>
          <FileText size={14} aria-hidden="true" /> ① PRD
          {openGaps > 0 && <span className="ml-1 rounded-full bg-amber-100 px-1.5 text-[11px] text-amber-900">빈칸 {openGaps}</span>}
        </TabBtn>
        <TabBtn active={tab === "features"} onClick={() => setTab("features")}>
          <Layers size={14} aria-hidden="true" /> ② 기능명세서 · 견적 ({features.length})
        </TabBtn>
        <TabBtn active={tab === "userflow"} onClick={() => setTab("userflow")}>
          <GitBranch size={14} aria-hidden="true" /> ③ 유저플로우 ({userFlows.length})
        </TabBtn>
        <TabBtn active={tab === "wireframe"} onClick={() => setTab("wireframe")}>
          <LayoutGrid size={14} aria-hidden="true" /> ④ 와이어프레임 ({confirmedWireframes}/{wireframes.length})
        </TabBtn>
        <TabBtn active={tab === "review"} onClick={() => setTab("review")}>
          <ShieldCheck size={14} aria-hidden="true" /> ⑤ AI 기획 검토
          {pendingReviews > 0 && <span className="ml-1 rounded-full bg-rose-100 px-1.5 text-[11px] text-rose-800">{pendingReviews}</span>}
        </TabBtn>
        <TabBtn active={tab === "landing"} onClick={() => setTab("landing")}>
          <LayoutTemplate size={14} aria-hidden="true" /> ⑥ 랜딩 초안
        </TabBtn>
        <TabBtn active={tab === "activity"} onClick={() => setTab("activity")}>
          <History size={14} aria-hidden="true" /> ⑦ 결정 · 변경 이력 ({activityLogs.length})
        </TabBtn>
      </div>

      {/* TAB 1: PRD & Field Gaps */}
      {tab === "prd" && (
        <section className="space-y-6">
          {!prd ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
              아직 상세 PRD 문서가 생성되지 않았습니다. 상단의 <strong>AI PRD · 플로우 · 와이어프레임 보강하기</strong> 버튼을 눌러 주세요.
            </div>
          ) : (
            <>
              {prd.field_gaps.length > 0 && (
                <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-bold text-amber-950">
                    <AlertTriangle size={16} aria-hidden="true" />
                    AI 빈칸 · 누락 조건 진단 ({openGaps}건 확인 필요)
                  </div>
                  <p className="text-xs text-amber-900">
                    빌더가 작업 중 되묻기 쉬운 조건들을 AI가 미리 짚어 드려요. 결정한 항목은 체크하고 아래 PRD에 반영한 뒤 저장하세요.
                  </p>
                  <ul className="space-y-2">
                    {prd.field_gaps.map((gap) => (
                      <li key={gap.id} className="rounded-xl border border-amber-200 bg-white p-3.5 text-xs">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <span className="inline-block rounded bg-amber-100 px-2 py-0.5 font-semibold text-amber-900">
                              {gap.field}
                            </span>
                            <p className="font-semibold text-slate-900">{gap.question}</p>
                            <p className="text-slate-600">AI 추천안: {gap.suggestion}</p>
                          </div>
                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => toggleGapResolved(gap.id)}
                              className={`shrink-0 rounded-lg border px-3 py-1.5 font-semibold ${
                                gap.resolved
                                  ? "border-teal-700 bg-teal-50 text-teal-800"
                                  : "border-slate-300 text-slate-700 hover:bg-slate-50"
                              }`}
                            >
                              {gap.resolved ? "확인 완료 ✓" : "확인함으로 표시"}
                            </button>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <form action={savePrdAction} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
                <input type="hidden" name="prd_json" value={JSON.stringify(prd)} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold text-slate-500">사용자 역할</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {prd.user_roles.map((role) => (
                        <span key={role} className="rounded-full bg-white border border-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-800">
                          {role}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="rounded-xl bg-slate-50 p-4">
                    <p className="text-xs font-semibold text-slate-500">대상 기기 · 환경</p>
                    <input
                      type="text"
                      value={prd.device_env}
                      disabled={!isOwner}
                      onChange={(e) => updatePrdField("device_env", e.target.value)}
                      className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900"
                    />
                  </div>
                </div>

                <PrdTextArea
                  label="1. 제품 개요"
                  value={prd.overview}
                  disabled={!isOwner}
                  onChange={(v) => updatePrdField("overview", v)}
                />
                <PrdTextArea
                  label="2. 해결하려는 문제와 솔루션"
                  value={prd.problem_solution}
                  disabled={!isOwner}
                  onChange={(v) => updatePrdField("problem_solution", v)}
                />
                <PrdTextArea
                  label="3. 타겟 사용자 및 핵심 이용 시나리오"
                  value={prd.target_scenarios}
                  disabled={!isOwner}
                  onChange={(v) => updatePrdField("target_scenarios", v)}
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <PrdTextArea
                    label="4. 성공 지표 (KPI)"
                    value={prd.success_metrics}
                    disabled={!isOwner}
                    onChange={(v) => updatePrdField("success_metrics", v)}
                  />
                  <PrdTextArea
                    label="5. 주요 리스크 및 대응 방안"
                    value={prd.risks}
                    disabled={!isOwner}
                    onChange={(v) => updatePrdField("risks", v)}
                  />
                </div>

                {prd.approved_notes && prd.approved_notes.length > 0 && (
                  <div className="rounded-xl border border-teal-200 bg-teal-50/50 p-4">
                    <p className="text-xs font-bold text-teal-900">승인된 AI 기획 검토 반영 사항 ({prd.approved_notes.length}건)</p>
                    <ul className="mt-2 space-y-1 text-xs text-teal-950">
                      {prd.approved_notes.map((n) => (
                        <li key={n}>• {n}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {isOwner && (
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <div>
                      {prdState.error && <p className="text-sm text-red-700">{prdState.error}</p>}
                      {prdState.success && <p className="text-sm font-medium text-teal-800">{prdState.success}</p>}
                    </div>
                    <button
                      type="submit"
                      disabled={savingPrd}
                      className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                    >
                      {savingPrd ? "저장 중…" : "PRD 변경 내용 저장"}
                    </button>
                  </div>
                )}
              </form>
            </>
          )}
        </section>
      )}

      {/* TAB 2: Feature Spec (R-/F- + Precondition/Data/Edge cases + Estimate) */}
      {tab === "features" && (
        <section className="space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-900">2-빌더 릴레이 예상 예산 분배 (Must+Should 합계 {won(totalAmount)})</p>
                <p className="mt-1 text-xs text-slate-600">
                  1단계 디자인 빌더(30%): <strong>{won(designBudget)}</strong> → 창업가 확정 후 2단계 개발 빌더(70%): <strong>{won(devBudget)}</strong>
                </p>
              </div>
              <p className="text-xs text-slate-500">우선순위를 바꾸면 견적과 기간이 실시간으로 다시 계산돼요.</p>
            </div>
          </div>

          <ul className="space-y-3">
            {features.map((feature, idx) => (
              <li key={feature.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-slate-900 px-2 py-0.5 text-xs font-mono font-semibold text-white">
                        {feature.req_code || `F-${String(idx + 1).padStart(2, "0")}`}
                      </span>
                      <span className="font-semibold text-slate-900">{feature.name}</span>
                      <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-medium text-teal-800">
                        {won(feature.unit_price)} · 약 {feature.estimated_days}일
                      </span>
                    </div>
                    <p className="text-sm text-slate-600">{feature.description}</p>
                    <p className="text-xs text-slate-500">개발 범위: {feature.scope}</p>
                    <p className="text-xs text-slate-500">견적 산정 근거: {feature.basis}</p>
                  </div>

                  {isOwner ? (
                    <div className="flex shrink-0 gap-1">
                      {PRIORITIES.map((p) => {
                        const active = feature.priority === p;
                        return (
                          <button
                            key={p}
                            type="button"
                            onClick={() => setPriority(feature.id, p)}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                              active
                                ? p === "must"
                                  ? "bg-teal-800 text-white"
                                  : p === "should"
                                    ? "bg-amber-600 text-white"
                                    : "bg-slate-600 text-white"
                                : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            {p.toUpperCase()}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                      {PRIORITY_LABELS[feature.priority]}
                    </span>
                  )}
                </div>

                {(feature.precondition || feature.data_inputs || feature.edge_cases) && (
                  <dl className="mt-4 grid gap-3 rounded-lg bg-slate-50 p-3.5 text-xs sm:grid-cols-3">
                    <div>
                      <dt className="font-semibold text-slate-500">선행 조건</dt>
                      <dd className="mt-1 text-slate-800">{feature.precondition || "-"}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-500">입력 · 저장 데이터</dt>
                      <dd className="mt-1 text-slate-800">{feature.data_inputs || "-"}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-slate-500">예외 처리 (Edge Case)</dt>
                      <dd className="mt-1 text-slate-800">{feature.edge_cases || "-"}</dd>
                    </div>
                  </dl>
                )}
              </li>
            ))}
          </ul>

          {isOwner && (
            <form action={saveFeaturesAction} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
              <input type="hidden" name="features_json" value={JSON.stringify(features)} />
              <div>
                <p className="text-sm font-medium text-slate-800">
                  현재 선택 합계: <strong>{won(totalAmount)}</strong> · 약 <strong>{totalDays}일</strong>
                </p>
                {featureState.error && <p className="mt-1 text-xs text-red-700">{featureState.error}</p>}
                {featureState.success && (
                  <p className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-teal-800">
                    <CheckCircle2 size={14} aria-hidden="true" /> {featureState.success}
                  </p>
                )}
              </div>
              <button
                type="submit"
                disabled={savingFeatures}
                className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
              >
                {savingFeatures ? "저장 중…" : "우선순위 · 견적 저장"}
              </button>
            </form>
          )}
        </section>
      )}

      {/* TAB 3: User Flow */}
      {tab === "userflow" && (
        <section className="space-y-4">
          {userFlows.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
              아직 유저플로우가 없습니다. 상단에서 AI 기획서 보강을 실행해 주세요.
            </div>
          ) : (
            <ol className="space-y-3">
              {userFlows.map((step) => (
                <li key={step.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-teal-800 text-xs font-bold text-white">
                      {step.step_order}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">{step.screen_name}</h3>
                    {step.linked_feature_ids.map((fid) => (
                      <span key={fid} className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-mono text-slate-700">
                        {fid}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 grid gap-3 text-xs sm:grid-cols-3">
                    <div className="rounded-lg bg-slate-50 p-3">
                      <p className="font-semibold text-slate-500">사용자 행동</p>
                      <p className="mt-1 text-slate-800">{step.user_action}</p>
                    </div>
                    <div className="rounded-lg bg-teal-50/60 p-3">
                      <p className="font-semibold text-teal-800">시스템 응답</p>
                      <p className="mt-1 text-slate-800">{step.system_response}</p>
                    </div>
                    <div className="rounded-lg bg-amber-50/70 p-3">
                      <p className="font-semibold text-amber-900">예외 분기 (Edge Case)</p>
                      <p className="mt-1 text-slate-800">{step.edge_case}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      )}

      {/* TAB 4: Wireframe Storyboard */}
      {tab === "wireframe" && (
        <section className="space-y-4">
          {wireframes.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
              아직 와이어프레임 스토리보드가 없습니다. 상단에서 AI 기획서 보강을 실행해 주세요.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {wireframes.map((wf) => (
                <article key={wf.id} className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700 uppercase">
                        {wf.layout_type}
                      </span>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                          wf.status === "confirmed"
                            ? "bg-teal-100 text-teal-800"
                            : wf.status === "rejected"
                              ? "bg-rose-100 text-rose-800"
                              : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {wf.status === "confirmed" ? "확정됨 ✓" : wf.status === "rejected" ? "수정 필요" : "스토리보드 초안"}
                      </span>
                    </div>
                    <h3 className="mt-2.5 text-base font-bold text-slate-900">{wf.screen_name}</h3>

                    {/* Wireframe preview mock */}
                    <div className="mt-3 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50 p-3.5 space-y-2">
                      <div className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white">
                        {wf.header}
                      </div>
                      {wf.blocks.map((block, i) => (
                        <div key={i} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs text-slate-700">
                          {block}
                        </div>
                      ))}
                      <div className="rounded-lg bg-teal-800 px-3 py-2 text-center text-xs font-semibold text-white">
                        {wf.primary_cta}
                      </div>
                    </div>
                  </div>

                  {isOwner && (
                    <div className="mt-4 flex gap-2 pt-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleWireframeDecision(wf.id, "confirmed")}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg bg-teal-800 px-3 py-2 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                      >
                        <CheckCircle2 size={13} aria-hidden="true" /> 화면 확정
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleWireframeDecision(wf.id, "rejected")}
                        className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                      >
                        <XCircle size={13} aria-hidden="true" /> 수정 필요
                      </button>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: 5-Perspective AI Review with Safe Approve/Discard */}
      {tab === "review" && (
        <section className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
            AI가 <strong>사업(PM) · UX · 개발 · QA · 보안</strong> 5대 관점에서 놓치기 쉬운 조건과 리스크를 진단합니다. <strong>제안 승인</strong>을 누른 항목만 안전하게 PRD 보완 결정 사항에 반영돼요.
          </div>
          {reviews.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
              아직 AI 기획 검토 내역이 없습니다. 상단에서 AI 기획서 보강을 실행해 주세요.
            </div>
          ) : (
            <ul className="space-y-3">
              {reviews.map((rev) => (
                <li key={rev.id} className="rounded-2xl border border-slate-200 bg-white p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-slate-900 px-2.5 py-0.5 text-xs font-semibold text-white">
                        {PERSPECTIVE_LABELS[rev.perspective]}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                          rev.severity === "high"
                            ? "bg-rose-100 text-rose-800"
                            : rev.severity === "medium"
                              ? "bg-amber-100 text-amber-900"
                              : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        중요도 {rev.severity.toUpperCase()}
                      </span>
                      <span className="text-xs text-slate-500">대상: {rev.target_section}</span>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        rev.status === "approved"
                          ? "bg-teal-100 text-teal-800"
                          : rev.status === "discarded"
                            ? "bg-slate-100 text-slate-500"
                            : "bg-indigo-50 text-indigo-800"
                      }`}
                    >
                      {rev.status === "approved" ? "승인·PRD 반영됨" : rev.status === "discarded" ? "무시됨" : "검토 대기"}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-sm font-bold text-slate-900">{rev.title}</h3>
                  <p className="mt-1 text-xs leading-5 text-slate-600">진단: {rev.issue}</p>
                  <p className="mt-2 rounded-lg bg-teal-50/70 p-3 text-xs leading-5 text-teal-950">
                    <strong>AI 보완 제안:</strong> {rev.suggestion}
                  </p>
                  {isOwner && rev.status === "pending" && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleReviewDecision(rev.id, "approved")}
                        className="rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                      >
                        제안 승인 (PRD에 반영)
                      </button>
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleReviewDecision(rev.id, "discarded")}
                        className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                      >
                        무시
                      </button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {/* TAB 6: Landing Page Draft */}
      {tab === "landing" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-wide text-teal-700">
            수요 검증용 랜딩페이지 초안 (0 → 1)
          </p>
          <div className="mt-4 rounded-xl bg-slate-950 p-6 text-white sm:p-8">
            <h2 className="text-2xl font-bold leading-tight">{blueprint.landing_draft.headline}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-300">{blueprint.landing_draft.subheadline}</p>
            <span className="mt-5 inline-flex rounded-lg bg-teal-500 px-5 py-2.5 text-sm font-semibold text-slate-950">
              {blueprint.landing_draft.cta_label}
            </span>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {blueprint.landing_draft.sections.map((sec, idx) => (
              <div key={idx} className="rounded-xl border border-slate-200 p-4">
                <p className="text-xs font-semibold text-teal-700">SECTION 0{idx + 1}</p>
                <h3 className="mt-1 font-semibold text-slate-900">{sec.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{sec.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* TAB 7: Activity & Decision Log */}
      {tab === "activity" && <ActivityDecisionLogTab logs={activityLogs} />}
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
      className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
        active ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
      }`}
    >
      {children}
    </button>
  );
}

function PrdTextArea({
  label,
  value,
  disabled,
  onChange,
}: {
  label: string;
  value: string;
  disabled: boolean;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block text-sm font-semibold text-slate-900">
      {label}
      <textarea
        rows={3}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm font-normal leading-6 text-slate-800 focus:outline-2 focus:outline-teal-700 disabled:bg-slate-50"
      />
    </label>
  );
}
