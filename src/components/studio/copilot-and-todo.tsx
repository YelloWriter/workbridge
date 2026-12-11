"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, useTransition } from "react";
import {
  Bot,
  CheckCircle2,
  Clock,
  History,
  Send,
  Sparkles,
  User,
  XCircle,
} from "lucide-react";
import {
  requestCopilotProposalAction,
  resolveCopilotProposalAction,
  type StudioActionState,
} from "@/app/studio/actions";
import type { ActivityLogEntry, PendingProposal } from "./blueprint-schema";

const QUICK_PROMPTS = [
  "환불·취소 예외 정책을 PRD에 추가해 줘",
  "카카오 소셜 로그인 기능을 Must로 추가해 줘",
  "관리자 대시보드 화면 와이어프레임을 추가해 줘",
];

const TARGET_BADGE: Record<PendingProposal["target_type"], string> = {
  prd_note: "PRD 정책 추가",
  feature_add: "새 기능 추가",
  feature_priority: "우선순위 변경",
  wireframe_add: "새 화면 추가",
};

export function GuidedStartTodoBar({
  blueprintId,
  openGaps,
  pendingReviews,
  pendingProposals,
  confirmedWireframes,
  totalWireframes,
  onJumpTab,
}: {
  blueprintId: string;
  openGaps: number;
  pendingReviews: number;
  pendingProposals: number;
  confirmedWireframes: number;
  totalWireframes: number;
  onJumpTab: (tab: "prd" | "review" | "wireframe") => void;
}) {
  const steps = [
    {
      label: "1. PRD 빈칸 확인",
      done: openGaps === 0,
      hint: openGaps > 0 ? `${openGaps}건 남음` : "완료",
      action: () => onJumpTab("prd"),
    },
    {
      label: "2. AI 검토 · 제안 결정",
      done: pendingReviews === 0 && pendingProposals === 0,
      hint: pendingReviews + pendingProposals > 0 ? `${pendingReviews + pendingProposals}건 대기` : "완료",
      action: () => onJumpTab("review"),
    },
    {
      label: "3. 와이어프레임 확정",
      done: totalWireframes > 0 && confirmedWireframes === totalWireframes,
      hint: `${confirmedWireframes}/${totalWireframes} 확정`,
      action: () => onJumpTab("wireframe"),
    },
  ];

  const doneCount = steps.filter((s) => s.done).length;
  const pct = Math.round((doneCount / steps.length) * 100);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-teal-800">지금 할 일 · 런칭 기획서 준비도</p>
          <p className="mt-0.5 text-sm font-bold text-slate-900">
            {doneCount === steps.length
              ? "기획서 준비 완료! 이제 빌더에게 바로 프로젝트를 열 수 있어요."
              : `발주 전 ${steps.length - doneCount}단계만 더 확인하면 빌더가 되묻지 않고 바로 착수해요.`}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-28 overflow-hidden rounded-full bg-slate-100 h-2">
            <div className="h-2 rounded-full bg-teal-700 transition-all" style={{ width: `${pct}%` }} />
          </div>
          <span className="text-xs font-bold text-teal-900">{pct}%</span>
        </div>
      </div>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-4">
        {steps.map((step) => (
          <button
            key={step.label}
            type="button"
            onClick={step.action}
            className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left text-xs transition ${
              step.done
                ? "border-teal-200 bg-teal-50/70 text-teal-900"
                : "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-teal-600"
            }`}
          >
            <span className="font-semibold">{step.label}</span>
            <span className={step.done ? "font-bold text-teal-800" : "text-slate-500"}>
              {step.done ? "✓" : step.hint}
            </span>
          </button>
        ))}
        <Link
          href={`/projects/new?blueprint=${blueprintId}`}
          className="flex items-center justify-between rounded-xl bg-teal-800 px-3.5 py-2.5 text-xs font-semibold text-white hover:bg-teal-900"
        >
          <span>4. 프로젝트 발주</span>
          <span>→</span>
        </Link>
      </div>
    </section>
  );
}

export function AiCopilotPanel({
  blueprintId,
  initialProposals,
  isOwner,
  onProposalResolved,
}: {
  blueprintId: string;
  initialProposals: PendingProposal[];
  isOwner: boolean;
  onProposalResolved: (proposal: PendingProposal, decision: "approved" | "rejected") => void;
}) {
  const [proposals, setProposals] = useState<PendingProposal[]>(initialProposals);
  const [instruction, setInstruction] = useState("");
  const [notice, setNotice] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const [state, formAction, requesting] = useActionState<StudioActionState, FormData>(
    requestCopilotProposalAction.bind(null, blueprintId),
    {}
  );

  useEffect(() => {
    if (state.proposal) {
      const created = state.proposal;
      setProposals((prev) => (prev.some((p) => p.id === created.id) ? prev : [created, ...prev]));
      setInstruction("");
    }
  }, [state.proposal]);

  const pendingList = proposals.filter((p) => p.status === "pending");

  function handleResolve(prop: PendingProposal, decision: "approved" | "rejected") {
    setProposals((prev) => prev.map((p) => (p.id === prop.id ? { ...p, status: decision } : p)));
    onProposalResolved(prop, decision);
    startTransition(async () => {
      const res = await resolveCopilotProposalAction(blueprintId, prop.id, decision);
      setNotice(res.error ?? res.success ?? null);
    });
  }

  return (
    <section className="rounded-2xl border border-indigo-200 bg-indigo-50/40 p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-700 text-white">
            <Bot size={16} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-bold text-slate-900">AI PM 코파일럿 · 안전한 제안 승인</h2>
            <p className="text-xs text-slate-600">
              자연어로 수정·추가를 요청하면 AI가 바로 덮어쓰지 않고 <strong>승인 대기 제안</strong>으로 먼저 보여드려요.
            </p>
          </div>
        </div>
        {pendingList.length > 0 && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-700 px-3 py-1 text-xs font-semibold text-white">
            <span className="h-2 w-2 rounded-full bg-amber-300 animate-pulse" />
            대기 제안 {pendingList.length}건
          </span>
        )}
      </div>

      {isOwner && (
        <form action={formAction} className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => setInstruction(q)}
                className="rounded-full border border-indigo-200 bg-white px-3 py-1 text-[11px] font-medium text-indigo-900 hover:bg-indigo-100"
              >
                + {q}
              </button>
            ))}
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              name="instruction"
              required
              minLength={4}
              maxLength={400}
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder='예: "예약 취소 시 24시간 전 전액 환불 정책을 PRD에 추가해 줘"'
              className="flex-1 rounded-xl border border-indigo-200 bg-white px-4 py-2.5 text-sm text-slate-900 focus:outline-2 focus:outline-indigo-600"
            />
            <button
              type="submit"
              disabled={requesting}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-indigo-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 disabled:opacity-60"
            >
              {requesting ? <Sparkles size={15} className="animate-spin" aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
              {requesting ? "제안 생성 중…" : "AI 제안 받기"}
            </button>
          </div>
          {state.error && <p role="alert" className="text-xs text-red-700">{state.error}</p>}
          {state.success && <p className="text-xs font-medium text-teal-800">{state.success}</p>}
          {notice && <p className="text-xs font-medium text-indigo-900">{notice}</p>}
        </form>
      )}

      {proposals.length > 0 && (
        <ul className="space-y-2.5 pt-1">
          {proposals.slice(0, 6).map((prop) => (
            <li key={prop.id} className="rounded-xl border border-indigo-200/80 bg-white p-4 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 font-semibold text-indigo-900">
                    {TARGET_BADGE[prop.target_type]}
                  </span>
                  <span className="font-bold text-slate-900">{prop.title}</span>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-semibold ${
                    prop.status === "approved"
                      ? "bg-teal-100 text-teal-800"
                      : prop.status === "rejected"
                        ? "bg-slate-100 text-slate-500"
                        : "bg-amber-100 text-amber-900"
                  }`}
                >
                  {prop.status === "approved" ? "승인·반영됨 ✓" : prop.status === "rejected" ? "거절됨" : "승인 대기"}
                </span>
              </div>
              <p className="mt-1.5 text-slate-500">요청: &ldquo;{prop.prompt}&rdquo;</p>
              <p className="mt-1.5 text-slate-700">{prop.rationale}</p>
              <div className="mt-2 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 font-medium text-slate-800">
                변경 미리보기: {prop.diff_preview}
              </div>
              {isOwner && prop.status === "pending" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleResolve(prop, "approved")}
                    className="inline-flex items-center gap-1 rounded-lg bg-teal-800 px-3.5 py-1.5 font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
                  >
                    <CheckCircle2 size={13} aria-hidden="true" /> 제안 승인 (기획서 반영)
                  </button>
                  <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleResolve(prop, "rejected")}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                  >
                    <XCircle size={13} aria-hidden="true" /> 거절
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function ActivityDecisionLogTab({ logs }: { logs: ActivityLogEntry[] }) {
  if (logs.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
        아직 기록된 결정 · 변경 이력이 없습니다. PRD를 저장하거나 AI 제안을 승인하면 여기에 자동으로 누적돼요.
      </div>
    );
  }

  return (
    <section className="space-y-3">
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs text-slate-700">
        <span className="font-semibold text-slate-900">결정 · 변경 이력 (SSOT Decision Log):</span>{" "}
        기획서가 왜 이렇게 바뀌었는지 행위자(AI / 창업가)와 결정 번호(D-01...)로 기록되어 빌더가 맥락을 한눈에 이해할 수 있어요.
      </div>
      <ol className="space-y-2.5">
        {logs.map((entry) => (
          <li key={entry.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-xs">
            <span
              className={`mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                entry.actor === "ai"
                  ? "bg-indigo-100 text-indigo-800"
                  : entry.actor === "founder"
                    ? "bg-teal-100 text-teal-800"
                    : "bg-slate-100 text-slate-700"
              }`}
            >
              {entry.actor === "ai" ? (
                <Bot size={14} aria-hidden="true" />
              ) : entry.actor === "founder" ? (
                <User size={14} aria-hidden="true" />
              ) : (
                <History size={14} aria-hidden="true" />
              )}
            </span>
            <div className="flex-1 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                {entry.decision_code && (
                  <span className="rounded bg-teal-800 px-2 py-0.5 font-mono text-[11px] font-bold text-white">
                    {entry.decision_code}
                  </span>
                )}
                <span className="font-semibold text-slate-900">
                  {entry.actor === "ai" ? "AI 스튜디오" : entry.actor === "founder" ? "창업가" : "시스템"}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-400">
                  <Clock size={11} aria-hidden="true" />
                  {new Date(entry.created_at).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })}
                </span>
              </div>
              <p className="text-slate-700 leading-5">{entry.summary}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
