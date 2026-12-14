"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Code2,
  Palette,
  Pause,
  Play,
  Rocket,
  ShieldCheck,
  Sparkles,
  Timer,
  UsersRound,
} from "lucide-react";
import { RelayStepDemo } from "./relay-step-demo";

export interface LiveRelayItem {
  mode: "live" | "preview";
  badgeLabel: string;
  title: string;
  budgetLabel: string;
  durationLabel: string;
  activeStageIndex: number;
  progressPercent: number;
  href: string;
  ctaLabel: string;
  statusNote: string;
}

const RELAY_STAGES = [
  {
    step: "STEP 01",
    title: "AI 기획 정리",
    highlight: "무료 · 1분 완성",
    desc: "한 줄 아이디어를 기능·견적·화면 흐름으로 자동 정리해요.",
    percent: 25,
    icon: Sparkles,
    tintBg: "bg-[#fff4f1]",
    tintBorder: "border-[#f3b6a9]",
    tintText: "text-wb-coral",
  },
  {
    step: "STEP 02",
    title: "디자인 빌더",
    highlight: "예산 30%",
    desc: "스타트업 전문 디자이너가 화면 시안과 UI 킷을 완성해요.",
    percent: 55,
    icon: Palette,
    tintBg: "bg-[#fff5f2]",
    tintBorder: "border-[#f1b9ac]",
    tintText: "text-wb-coral",
  },
  {
    step: "STEP 03",
    title: "창업가 확인",
    highlight: "버튼 한 번",
    desc: "체크포인트 보드에서 시안을 보고 버튼 한 번으로 확정해요.",
    percent: 78,
    icon: CheckCircle2,
    tintBg: "bg-[#fef9ec]",
    tintBorder: "border-[#ecd299]",
    tintText: "text-[#9c6f19]",
  },
  {
    step: "STEP 04",
    title: "개발 빌더",
    highlight: "예산 70%",
    desc: "확정된 시안을 개발자가 바통 터치해 실제 서비스로 출시해요.",
    percent: 100,
    icon: Code2,
    tintBg: "bg-[#f2f6f3]",
    tintBorder: "border-[#bfd4c4]",
    tintText: "text-wb-forest",
  },
] as const;

export function LiveRelayBanner({ item }: { item: LiveRelayItem }) {
  const [selectedStage, setSelectedStage] = useState(item.activeStageIndex);
  const [autoPlay, setAutoPlay] = useState(item.mode === "preview");

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setSelectedStage((prev) => (prev + 1) % RELAY_STAGES.length);
    }, 5800);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  const stage = RELAY_STAGES[selectedStage] ?? RELAY_STAGES[0];
  const barPercent =
    item.mode === "live" && selectedStage === item.activeStageIndex
      ? item.progressPercent
      : stage.percent;

  return (
    <div className="wb-card overflow-hidden p-6 sm:p-8">
      {/* Top Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="relative inline-flex h-3 w-3 items-center justify-center" aria-hidden="true">
            <span className="wb-pulse-ring absolute inline-flex h-full w-full rounded-full bg-wb-coral/60" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-wb-coral" />
          </span>
          <span className="text-sm font-extrabold tracking-tight text-wb-ink sm:text-base">
            {item.badgeLabel}
          </span>
          <span className="rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-[11px] font-bold text-wb-coral">
            {item.mode === "live" ? "내 진행 중" : "실시간 바통 터치"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-[#edd9b7] bg-[#fdf6e7] px-3.5 py-1 text-xs font-extrabold text-[#9a6a1a]">
            {item.budgetLabel}
          </span>
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="wb-btn-pop inline-flex items-center gap-1 rounded-full border border-wb-line bg-wb-cream px-3 py-1 text-[11px] font-bold text-wb-ink hover:bg-white"
            aria-label={autoPlay ? "릴레이 자동 재생 일시정지" : "릴레이 자동 재생 시작"}
          >
            {autoPlay ? <Pause size={11} aria-hidden="true" /> : <Play size={11} aria-hidden="true" />}
            {autoPlay ? "자동 재생 중" : "흐름 재생"}
          </button>
        </div>
      </div>

      {/* Inner Animated Relay Track */}
      <div className="mt-5 rounded-[24px] border border-wb-line bg-wb-ivory p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#fff4f1] text-wb-coral">
              <Rocket size={15} className="wb-animate-float" aria-hidden="true" />
            </span>
            <p className="text-sm font-bold text-wb-ink sm:text-base">{item.title}</p>
          </div>
          <span
            key={barPercent}
            className="wb-animate-pop text-sm font-extrabold tabular-nums text-wb-coral sm:text-base"
          >
            {barPercent}%
          </span>
        </div>

        {/* Animated Shimmer Progress Bar with Gliding Baton Marker */}
        <div className="relative mt-4 h-3 w-full overflow-visible rounded-full bg-[#efeae0]">
          <div
            className="wb-shimmer relative h-full rounded-full bg-gradient-to-r from-[#f08b78] via-wb-coral to-[#d85341] transition-all duration-700 ease-out"
            style={{ width: `${barPercent}%` }}
          >
            <span
              aria-hidden="true"
              className="absolute -right-2 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-wb-coral text-white shadow-md"
            >
              <Sparkles size={11} />
            </span>
          </div>
        </div>

        {/* 4 Interactive Relay Stage Cards with Animated Connecting Arrows */}
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RELAY_STAGES.map((st, idx) => {
            const Icon = st.icon;
            const isActive = idx === selectedStage;
            const isCompleted = idx < selectedStage;
            const isLiveCurrent = item.mode === "live" && idx === item.activeStageIndex;

            return (
              <div key={st.step} className="relative flex items-stretch">
                <button
                  type="button"
                  onClick={() => {
                    setAutoPlay(false);
                    setSelectedStage(idx);
                  }}
                  className={`group relative flex w-full flex-col items-center rounded-2xl border px-4 py-4 text-center transition-all duration-300 ${
                    isActive
                      ? `${st.tintBg} ${st.tintBorder} -translate-y-1 border-2 shadow-[0_12px_26px_rgba(226,99,82,0.14)]`
                      : isCompleted
                        ? "border-wb-line bg-white/95 hover:-translate-y-0.5 hover:border-wb-coral/40"
                        : "border-wb-line bg-white/75 hover:-translate-y-0.5 hover:bg-white"
                  }`}
                >
                  {isLiveCurrent && (
                    <span className="wb-animate-pop absolute -top-2.5 rounded-full bg-wb-coral px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                      현재 내 단계
                    </span>
                  )}
                  {!isLiveCurrent && isActive && (
                    <span className="wb-animate-pop absolute -top-2.5 rounded-full bg-wb-forest px-2.5 py-0.5 text-[10px] font-bold text-white shadow-xs">
                      바통 진행 중
                    </span>
                  )}

                  <span
                    className={`inline-flex h-10 w-10 items-center justify-center rounded-2xl transition-transform duration-300 ${
                      isActive
                        ? "wb-animate-float bg-white shadow-xs " + st.tintText
                        : isCompleted
                          ? "bg-[#edf7f0] text-emerald-700"
                          : "bg-wb-cream text-wb-muted group-hover:scale-110"
                    }`}
                  >
                    <Icon size={18} aria-hidden="true" />
                  </span>

                  <span className="mt-2.5 text-[10px] font-bold tracking-wide text-wb-muted">
                    {st.step}
                  </span>
                  <strong className="mt-0.5 text-sm font-extrabold text-wb-ink">{st.title}</strong>
                  <span className={`mt-1 text-xs font-bold ${isActive ? st.tintText : "text-wb-muted"}`}>
                    {st.highlight}
                  </span>
                </button>

                {/* Animated Flowing Connector between cards on Desktop */}
                {idx < RELAY_STAGES.length - 1 && (
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 24 24"
                    className="pointer-events-none absolute -right-3 top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 lg:block"
                  >
                    <path
                      d="M2 12H20M14 6L20 12L14 18"
                      fill="none"
                      stroke={idx < selectedStage ? "#e26352" : "#d4d7c9"}
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={idx === selectedStage ? "wb-animate-dash" : ""}
                    />
                  </svg>
                )}
              </div>
            );
          })}
        </div>

        {/* Interactive Cursor-Animated Screen Demo for the Active Step */}
        <RelayStepDemo stageIndex={selectedStage} />

        {/* Active Stage Live Caption */}
        <div
          key={stage.step}
          className="wb-animate-pop mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-wb-line bg-white px-4 py-3"
        >
          <p className="text-xs leading-5 text-wb-ink sm:text-sm">
            <strong className="mr-1.5 text-wb-coral">{stage.title}</strong>
            <span className="text-wb-muted">{stage.desc}</span>
          </p>
          <Link
            href={item.href}
            className="wb-btn-primary shrink-0 px-5 py-2.5 text-xs"
          >
            <span>{item.ctaLabel}</span>
          </Link>
        </div>
      </div>

      {/* Bottom Trust Pill Row */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="wb-chip-lift inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-wb-cream px-3.5 py-1.5 text-xs font-semibold text-wb-ink">
            <Timer size={13} className="text-wb-coral" aria-hidden="true" />
            {item.durationLabel}
          </span>
          <span className="wb-chip-lift inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-wb-cream px-3.5 py-1.5 text-xs font-semibold text-wb-ink">
            <ShieldCheck size={13} className="text-wb-coral" aria-hidden="true" />
            에스크로 안전 보호
          </span>
          <span className="wb-chip-lift inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-wb-cream px-3.5 py-1.5 text-xs font-semibold text-wb-ink">
            <UsersRound size={13} className="text-wb-coral" aria-hidden="true" />
            딱 맞는 빌더 매칭
          </span>
        </div>
        <p className="text-xs text-wb-muted">{item.statusNote}</p>
      </div>
    </div>
  );
}
