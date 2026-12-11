"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { ArrowRight, CheckCircle2, Layers, LayoutTemplate, Calculator } from "lucide-react";
import { updateBlueprintFeaturesAction, type StudioActionState } from "@/app/studio/actions";
import {
  LAUNCH_PACKS,
  LAUNCH_PACK_LABELS,
  PRIORITY_LABELS,
  summarizeBlueprint,
  type BlueprintFeature,
  type FeaturePriority,
  type StoredBlueprint,
} from "./blueprint-schema";

type Tab = "features" | "estimate" | "landing";

const PRIORITIES: FeaturePriority[] = ["must", "should", "later"];

function won(value: number) {
  return `${Math.round(value).toLocaleString("ko-KR")}원`;
}

export function BlueprintView({
  blueprint,
  isOwner,
}: {
  blueprint: StoredBlueprint;
  isOwner: boolean;
}) {
  const [tab, setTab] = useState<Tab>("features");
  const [features, setFeatures] = useState<BlueprintFeature[]>(blueprint.features);
  const [state, saveAction, saving] = useActionState<StudioActionState, FormData>(
    updateBlueprintFeaturesAction.bind(null, blueprint.id),
    {}
  );

  const { totalAmount, totalDays } = summarizeBlueprint(features);
  const packInfo = LAUNCH_PACKS.find((p) => p.id === blueprint.launch_pack);
  const designBudget = Math.round((totalAmount * 0.3) / 10000) * 10000;
  const devBudget = Math.max(10000, totalAmount - designBudget);

  function setPriority(id: string, priority: FeaturePriority) {
    setFeatures((prev) => prev.map((item) => (item.id === id ? { ...item, priority } : item)));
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
        </div>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">{blueprint.title}</h1>
        <p className="mt-2 text-sm leading-6 text-slate-700">{blueprint.summary}</p>

        <dl className="mt-6 grid gap-4 rounded-xl bg-white p-4 border border-slate-200 sm:grid-cols-3">
          <div>
            <dt className="text-xs text-slate-500">예상 총 견적 (Must+Should)</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">{won(totalAmount)}</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">예상 개발 기간</dt>
            <dd className="mt-1 text-xl font-bold text-slate-900">약 {totalDays}일</dd>
          </div>
          <div>
            <dt className="text-xs text-slate-500">추천 기술 스택</dt>
            <dd className="mt-1 flex flex-wrap gap-1.5">
              {blueprint.recommended_skills.map((skill) => (
                <span key={skill} className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                  {skill}
                </span>
              ))}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <Link
            href={`/projects/new?blueprint=${blueprint.id}`}
            className="inline-flex items-center gap-2 rounded-xl bg-teal-800 px-6 py-3 text-sm font-semibold text-white hover:bg-teal-900"
          >
            이 기획안으로 프로젝트 열기 <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link
            href="/studio"
            className="inline-flex items-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            새 아이디어 입력하기
          </Link>
        </div>
      </section>

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={tab === "features"}
          onClick={() => setTab("features")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === "features" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <Layers size={15} aria-hidden="true" /> ① 핵심 기능 &amp; 우선순위
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "estimate"}
          onClick={() => setTab("estimate")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === "estimate" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <Calculator size={15} aria-hidden="true" /> ② 예상 견적 &amp; 2-빌더 배분
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={tab === "landing"}
          onClick={() => setTab("landing")}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-sm font-semibold ${
            tab === "landing" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"
          }`}
        >
          <LayoutTemplate size={15} aria-hidden="true" /> ③ 랜딩 초안 미리보기
        </button>
      </div>

      {tab === "features" && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">
              우선순위를 바꾸면 이번 출시 범위(`Must` + `Should`)와 예상 견적이 바로 재계산돼요.
            </p>
            {isOwner && (
              <form action={saveAction}>
                <input type="hidden" name="features_json" value={JSON.stringify(features)} />
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
                >
                  {saving ? "저장하고 있어요…" : "우선순위 변경 저장"}
                </button>
              </form>
            )}
          </div>
          {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
          {state.success && <p className="text-sm text-teal-800">{state.success}</p>}

          <div className="space-y-3">
            {features.map((item) => (
              <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-semibold text-slate-900">{item.name}</h2>
                    <p className="mt-1 text-sm text-slate-600">{item.description}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      개발 범위: <strong className="text-slate-700">{item.scope}</strong>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">{won(item.unit_price)}</p>
                    <p className="text-xs text-slate-500">약 {item.estimated_days}일</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                  <span className="text-xs text-slate-500">산정 근거: {item.basis}</span>
                  {isOwner ? (
                    <div className="flex flex-wrap gap-1.5">
                      {PRIORITIES.map((p) => (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPriority(item.id, p)}
                          className={`rounded-full px-3 py-1 text-xs font-medium ${
                            item.priority === p
                              ? p === "must"
                                ? "bg-teal-800 text-white"
                                : p === "should"
                                  ? "bg-amber-600 text-white"
                                  : "bg-slate-600 text-white"
                              : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                          }`}
                        >
                          {PRIORITY_LABELS[p]}
                        </button>
                      ))}
                    </div>
                  ) : (
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                      {PRIORITY_LABELS[item.priority]}
                    </span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {tab === "estimate" && (
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-semibold text-slate-900">예상 견적 및 2-빌더 릴레이 배분 안내</h2>
          <p className="text-sm text-slate-600">
            참고 견적이며 실제 계약 금액은 빌더와 합의해 확정해요. 2-빌더 릴레이로 발주하면 디자인(약 30%)과 개발(약 70%) 프로젝트가 자동으로 연결되어 생성돼요.
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-teal-800">1단계 · 디자이너 빌더 (약 30%)</p>
              <p className="mt-1 text-lg font-bold text-slate-900">{won(designBudget)}</p>
              <p className="mt-1 text-xs text-slate-600">UX/UI 시안 제작 → 창업가 확정 → 개발자 전달</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-indigo-800">2단계 · 개발자 빌더 (약 70%)</p>
              <p className="mt-1 text-lg font-bold text-slate-900">{won(devBudget)}</p>
              <p className="mt-1 text-xs text-slate-600">확정 디자인 기반 구현 → 출시 체크리스트 검수</p>
            </div>
          </div>
        </section>
      )}

      {tab === "landing" && (
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="bg-slate-900 px-6 py-12 text-center text-white sm:px-10">
            <p className="text-xs font-semibold uppercase tracking-widest text-teal-300">
              AI LANDING DRAFT · 0 → 1 PREVIEW
            </p>
            <h2 className="mt-3 text-2xl font-bold sm:text-3xl">{blueprint.landing_draft.headline}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300">
              {blueprint.landing_draft.subheadline}
            </p>
            <div className="mt-6">
              <span className="inline-flex items-center gap-2 rounded-full bg-teal-500 px-6 py-3 text-sm font-semibold text-slate-950">
                <CheckCircle2 size={16} aria-hidden="true" />
                {blueprint.landing_draft.cta_label}
              </span>
            </div>
          </div>
          <div className="grid gap-4 p-6 sm:grid-cols-2 sm:p-8">
            {blueprint.landing_draft.sections.map((sec, idx) => (
              <div key={`${sec.title}-${idx}`} className="rounded-xl border border-slate-200 p-5">
                <span className="text-xs font-semibold text-teal-700">SECTION 0{idx + 1}</span>
                <h3 className="mt-1 font-semibold text-slate-900">{sec.title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{sec.body}</p>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
