"use client";

import { useActionState, useState } from "react";
import { Sparkles, ArrowRight } from "lucide-react";
import { generateBlueprintAction, type StudioActionState } from "@/app/studio/actions";
import { LAUNCH_PACKS, type LaunchPack } from "./blueprint-schema";

const EXAMPLES = [
  "반려견 산책 매칭 앱을 만들고 싶어요",
  "동네 미용실 예약·노쇼 방지 웹 서비스 만들고 싶어요",
  "1인 클래스 결제·수강생 관리 페이지 만들고 싶어요",
];

export function StudioForm({ initialIdea = "" }: { initialIdea?: string }) {
  const [state, action, pending] = useActionState<StudioActionState, FormData>(
    generateBlueprintAction,
    {}
  );
  const [idea, setIdea] = useState(initialIdea);
  const [pack, setPack] = useState<LaunchPack>("web_mvp_3w");

  return (
    <form action={action} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div>
        <label htmlFor="studio-idea" className="block text-sm font-semibold text-slate-900">
          만들고 싶은 서비스를 한 줄로 적어 주세요
        </label>
        <textarea
          id="studio-idea"
          name="idea"
          required
          minLength={5}
          maxLength={500}
          rows={3}
          value={idea}
          onChange={(e) => setIdea(e.target.value)}
          placeholder='예: "동네 카페 예약·대기 알림 앱을 만들고 싶어요"'
          className="mt-2 w-full rounded-xl border border-slate-300 bg-white p-4 text-sm leading-6 text-slate-900 focus:outline-2 focus:outline-teal-700"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {EXAMPLES.map((sample) => (
            <button
              key={sample}
              type="button"
              onClick={() => setIdea(sample)}
              className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs text-slate-700 hover:border-teal-700 hover:text-teal-800"
            >
              {sample}
            </button>
          ))}
        </div>
      </div>

      <fieldset>
        <legend className="text-sm font-semibold text-slate-900">목적에 맞는 런칭 팩을 고르세요</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {LAUNCH_PACKS.map((item) => {
            const active = pack === item.id;
            return (
              <label
                key={item.id}
                className={`cursor-pointer rounded-xl border p-4 transition ${
                  active
                    ? "border-teal-800 bg-teal-50/60 ring-1 ring-teal-800"
                    : "border-slate-200 hover:border-slate-400"
                }`}
              >
                <input
                  type="radio"
                  name="launch_pack"
                  value={item.id}
                  checked={active}
                  onChange={() => setPack(item.id)}
                  className="sr-only"
                />
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-900">{item.label}</span>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-teal-800 border border-teal-200">
                    {item.badge}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-5 text-slate-600">{item.summary}</p>
              </label>
            );
          })}
        </div>
      </fieldset>

      {state.error && (
        <p role="alert" className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {state.error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="text-xs text-slate-500">
          AI가 랜딩 초안 · 핵심 기능 우선순위 · 예상 견적 근거 · 개발 기간을 1분 안에 정리해 드려요.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-800 px-6 py-3.5 text-sm font-semibold text-white hover:bg-teal-900 disabled:cursor-wait disabled:opacity-60"
        >
          <Sparkles size={16} aria-hidden="true" />
          {pending ? "AI가 기능과 견적을 정리하고 있어요…" : "1분 만에 기획안 만들기"}
          {!pending && <ArrowRight size={16} aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}
