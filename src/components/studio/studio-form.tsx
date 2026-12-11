"use client";

import { useActionState, useState } from "react";
import { Sparkles, ArrowRight, Shuffle } from "lucide-react";
import { generateBlueprintAction, type StudioActionState } from "@/app/studio/actions";
import { LAUNCH_PACKS, type LaunchPack } from "./blueprint-schema";

const TOPIC_POOL = [
  "반려견 산책 매칭 및 실시간 위치 공유 앱을 만들고 싶어요",
  "동네 미용실 예약·노쇼 방지 웹 서비스 만들고 싶어요",
  "1인 클래스 결제·수강생 출석 관리 페이지 만들고 싶어요",
  "소규모 카페 단골 스탬프·신메뉴 알림 모바일 웹 만들고 싶어요",
  "시니어 복약 알림·가족 안부 확인 앱을 만들고 싶어요",
  "프리랜서용 견적서·전자계약·정산 자동화 웹 SaaS 만들고 싶어요",
  "동네 테니스·러닝 모임 번개 매칭 앱 만들고 싶어요",
  "개인 PT 트레이너 식단·운동 루틴 피드백 앱 만들고 싶어요",
];

const DEVICE_OPTIONS = [
  { id: "모바일·PC 반응형 웹", label: "모바일·PC 반응형 웹" },
  { id: "iOS/Android 모바일 앱", label: "iOS/Android 모바일 앱" },
  { id: "반응형 웹 + 관리자 대시보드", label: "반응형 웹 + 관리자" },
];

export function StudioForm({ initialIdea = "" }: { initialIdea?: string }) {
  const [state, action, pending] = useActionState<StudioActionState, FormData>(
    generateBlueprintAction,
    {}
  );
  const [idea, setIdea] = useState(initialIdea);
  const [pack, setPack] = useState<LaunchPack>("web_mvp_3w");
  const [deviceEnv, setDeviceEnv] = useState(DEVICE_OPTIONS[0].id);
  const [topicIdx, setTopicIdx] = useState(0);

  function suggestRandomTopic() {
    const nextIdx = (topicIdx + 1) % TOPIC_POOL.length;
    setTopicIdx(nextIdx);
    setIdea(TOPIC_POOL[nextIdx]);
  }

  return (
    <form action={action} className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="studio-idea" className="block text-sm font-semibold text-slate-900">
            만들고 싶은 서비스를 한 줄로 적어 주세요
          </label>
          <button
            type="button"
            onClick={suggestRandomTopic}
            className="inline-flex items-center gap-1.5 rounded-full border border-teal-200 bg-teal-50/70 px-3 py-1 text-xs font-semibold text-teal-800 hover:bg-teal-100"
          >
            <Shuffle size={12} aria-hidden="true" />
            다른 아이디어 추천받기
          </button>
        </div>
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
          {TOPIC_POOL.slice(0, 3).map((sample) => (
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
        <legend className="text-sm font-semibold text-slate-900">대상 기기 · 실행 환경</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {DEVICE_OPTIONS.map((opt) => {
            const active = deviceEnv === opt.id;
            return (
              <label
                key={opt.id}
                className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                  active
                    ? "border-teal-800 bg-teal-800 text-white"
                    : "border-slate-300 bg-white text-slate-700 hover:border-slate-500"
                }`}
              >
                <input
                  type="radio"
                  name="device_env"
                  value={opt.id}
                  checked={active}
                  onChange={() => setDeviceEnv(opt.id)}
                  className="sr-only"
                />
                {opt.label}
              </label>
            );
          })}
        </div>
      </fieldset>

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
          AI가 PRD(빈칸 진단) · 기능명세서(선행/예외) · 유저플로우 · 와이어프레임 · 5대 관점 기획 검토를 한 번에 생성해요.
        </p>
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-800 px-6 py-3.5 text-sm font-semibold text-white hover:bg-teal-900 disabled:cursor-wait disabled:opacity-60"
        >
          <Sparkles size={16} aria-hidden="true" />
          {pending ? "AI가 PRD · 명세 · 플로우 · 와이어프레임을 작성 중…" : "1분 만에 AI 기획서 만들기"}
          {!pending && <ArrowRight size={16} aria-hidden="true" />}
        </button>
      </div>
    </form>
  );
}
