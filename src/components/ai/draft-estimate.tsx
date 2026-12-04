"use client";

import { useState, useTransition } from "react";
import { estimateDraft } from "@/app/ai-estimate/draft-action";
import type { UnitEstimate } from "./estimate-schema";

const buttonClass =
  "inline-flex items-center justify-center rounded-lg border border-slate-300 bg-background px-4 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 disabled:cursor-wait disabled:opacity-50";
const applyClass =
  "inline-flex items-center justify-center rounded-lg bg-teal-800 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-50";

const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

/**
 * 등록 폼(아직 프로젝트 번호가 없음)에서 쓰는 AI 단가 분석. (의뢰인 시나리오 2단계, #99)
 * 1단계에 적은 설명으로 기능별 단가를 보여 주고, "예산에 반영"을 누르면 예산 칸에 총액을 넣는다.
 * 결과는 저장하지 않는다. 부모가 flex-wrap 줄이면 결과 상자는 다음 줄 전체를 쓴다.
 */
export function DraftEstimate({ getDescription, onApply }: { getDescription: () => string; onApply: (total: number) => void }) {
  const [result, setResult] = useState<UnitEstimate | null>(null);
  const [error, setError] = useState("");
  const [applied, setApplied] = useState(false);
  const [pending, start] = useTransition();

  function run() {
    setError("");
    setApplied(false);
    const description = getDescription().trim();
    if (description.length < 10) {
      setResult(null);
      setError("1단계 프로젝트 설명을 10자 이상 적어야 분석할 수 있어요.");
      return;
    }
    start(async () => {
      const answer = await estimateDraft(description);
      if (answer.ok) setResult(answer.value);
      else { setResult(null); setError(answer.error); }
    });
  }

  return (
    <>
      <button type="button" onClick={run} disabled={pending} className={buttonClass}>
        {pending ? "분석하고 있어요…" : result ? "AI 단가 다시 분석" : "AI 단가 분석"}
      </button>
      {error && <p role="alert" className="basis-full text-sm text-red-700">{error}</p>}
      {result && (
        <div className="basis-full rounded-xl border border-teal-200 bg-teal-50/40 p-4" aria-live="polite">
          <p className="text-sm font-semibold">기능별 참고 단가</p>
          <ul className="mt-3 divide-y divide-teal-100 text-sm">
            {result.items.map((item, index) => (
              <li key={index} className="py-2">
                <div className="flex justify-between gap-3">
                  <span className="font-medium">{item.name}</span>
                  <span className="shrink-0">{won(item.unit_price)}</span>
                </div>
                <p className="mt-1 text-xs text-slate-600">{item.description}</p>
                <p className="mt-0.5 text-xs text-slate-500">근거: {item.basis}</p>
              </li>
            ))}
          </ul>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-teal-100 pt-3">
            <p className="text-sm">총액 <strong>{won(result.total_amount)}</strong> <span className="text-xs text-slate-500">· 참고 금액이며 계약 금액이 아니에요</span></p>
            <button type="button" className={applyClass} onClick={() => { onApply(result.total_amount); setApplied(true); }}>
              {applied ? "예산에 반영했어요" : "예산에 반영"}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
