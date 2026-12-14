"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Code2,
  FileSignature,
  Lightbulb,
  Palette,
  Pause,
  Play,
  Rocket,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wallet,
} from "lucide-react";

type RoleMode = "founder" | "builder";

type JourneyStep = {
  num: string;
  tag: string;
  title: string;
  short: string;
  detail: string;
  pill: string;
  accentBg: string;
  accentText: string;
  diagramLabel: string;
  diagramChips: string[];
  icon: "idea" | "relay" | "board" | "launch" | "profile" | "apply" | "contract" | "payout";
};

const FOUNDER_STEPS: JourneyStep[] = [
  {
    num: "01",
    tag: "아이디어 정리",
    title: "말만 해도 기획서가 뚝딱",
    short: "한 줄만 적으면 기능·예산·화면이 정리돼요",
    detail: "기획서 쓰는 법 몰라도 괜찮아요. 한 줄 아이디어, 질문 4개, 적어둔 메모 중 편한 대로 넣으면 빌더가 바로 알아듣는 기획서가 나와요.",
    pill: "비용 0원 · 1분 완성",
    accentBg: "bg-[#fff1ec]",
    accentText: "text-wb-coral",
    diagramLabel: "아이디어 한 줄 → AI가 자동으로 쪼개드려요",
    diagramChips: ["핵심 기능 정리", "적정 예산 계산", "화면 흐름도", "와이어프레임"],
    icon: "idea",
  },
  {
    num: "02",
    tag: "2-빌더 릴레이",
    title: "디자인 끝나면 개발이 바통 터치",
    short: "디자이너 30% → 확인 → 개발자 70%",
    detail: "디자이너 따로, 개발자 따로 설명하느라 지치지 마세요. 마음에 드는 시안을 확정하면 개발자가 그대로 이어서 만들어요.",
    pill: "따로 설명할 필요 없음",
    accentBg: "bg-[#fdf4e3]",
    accentText: "text-[#a46312]",
    diagramLabel: "끊김 없는 2-빌더 바통 터치 구조",
    diagramChips: ["🎨 디자인 빌더 (30%)", "✅ 창업가 확인", "💻 개발 빌더 (70%)"],
    icon: "relay",
  },
  {
    num: "03",
    tag: "체크포인트 보드",
    title: "중간중간 보고, 맘에 들면 고!",
    short: "카톡 대신 한 화면에서 보고 확인",
    detail: "흩어진 메신저 찾느라 시간 쓰지 마세요. 빌더가 올린 진행 보고를 보고 버튼 한 번 눌러 방향을 확정하면 기록이 깔끔하게 남아요.",
    pill: "버튼 한 번 방향 확정",
    accentBg: "bg-[#eef7f1]",
    accentText: "text-[#1d6f42]",
    diagramLabel: "보고 → 확인 → 다음 단계가 한눈에",
    diagramChips: ["📸 시안 보고 도착", "👍 좋아요, 이대로 고!", "📝 변경 이력 자동 기록"],
    icon: "board",
  },
  {
    num: "04",
    tag: "안심 출시",
    title: "체크리스트 확인하고 첫 서비스 오픈!",
    short: "코드 몰라도 항목만 체크하면 안전 정산",
    detail: "화면 깨짐, 로그인·결제 동작, 원본 파일 전달까지 체크리스트로 확인한 뒤 승인해요. 작업 로그는 7일, 최종 파일은 30일간 백업할 수 있어요.",
    pill: "원본·도메인 100% 내 것",
    accentBg: "bg-[#f3efff]",
    accentText: "text-[#5b3cc4]",
    diagramLabel: "출시 직전 체크리스트 완료 → 정산",
    diagramChips: ["📱 반응형 확인", "🔐 로그인·결제 OK", "📦 원본 파일 수령", "🚀 첫 서비스 런칭!"],
    icon: "launch",
  },
];

const BUILDER_STEPS: JourneyStep[] = [
  {
    num: "01",
    tag: "프로필 등록",
    title: "내 강점과 스택을 멋지게 보여줘요",
    short: "디자인·웹·앱·AI 분야와 포트폴리오 등록",
    detail: "전문 분야와 기술 스택, 경력을 등록해 두면 내 스타일과 딱 맞는 스타트업 창업가에게 바로 노출돼요.",
    pill: "가입·등록 무료",
    accentBg: "bg-[#fff1ec]",
    accentText: "text-wb-coral",
    diagramLabel: "빌더 카드가 창업가 탐색 화면에 바로 노출",
    diagramChips: ["✨ 전문 분야 배지", "🛠 핵심 기술 스택", "⭐ 완료 리뷰 등급"],
    icon: "profile",
  },
  {
    num: "02",
    tag: "명확한 스펙 지원",
    title: "요구사항이 정리된 프로젝트에 지원",
    short: "모호한 외주 대신 기능·예외가 정리된 일감",
    detail: "AI 스튜디오로 필수 기능과 예외 조건까지 정리된 프로젝트를 보고, 내가 생각하는 합리적인 금액과 기간을 제안해요.",
    pill: "불필요한 견적 소모 최소화",
    accentBg: "bg-[#fdf4e3]",
    accentText: "text-[#a46312]",
    diagramLabel: "스펙 확인 → 금액·기간 제안 → 빠른 매칭",
    diagramChips: ["📋 Must/Should 구분", "💰 예상 금액 제안", "📅 예상 기간 제안"],
    icon: "apply",
  },
  {
    num: "03",
    tag: "안심 착수",
    title: "전자계약 & 에스크로 확인 후 시작",
    short: "대금이 안전하게 보관된 뒤에 작업해요",
    detail: "합의 금액에 동의하고 전자서명을 마치면 창업가가 에스크로 결제를 진행해요. 결제 완료 알림을 받고 안심하고 개발·디자인을 시작해요.",
    pill: "먹튀·미수금 걱정 끝",
    accentBg: "bg-[#eef7f1]",
    accentText: "text-[#1d6f42]",
    diagramLabel: "합의 → 양측 서명 → 에스크로 입금 확인",
    diagramChips: ["✍️ 전자서명 완료", "🛡 에스크로 보관", "🚀 작업 바로 착수"],
    icon: "contract",
  },
  {
    num: "04",
    tag: "깔끔한 정산",
    title: "체크포인트 보고하고 깔끔하게 정산!",
    short: "확정 기록 남기고 수수료 10% 제외 정산",
    detail: "단계별 보고로 방향 확정을 남겨 수정 분쟁을 줄이고, 최종 작업물 승인 후 수수료 10%를 제외한 90%가 투명하게 정산돼요.",
    pill: "투명한 90% 정산",
    accentBg: "bg-[#f3efff]",
    accentText: "text-[#5b3cc4]",
    diagramLabel: "보고 확정 누적 → 납품 승인 → 정산 완료",
    diagramChips: ["✅ 방향 확정 기록", "📤 최종 작업물 업로드", "💸 90% 정산 확정"],
    icon: "payout",
  },
];

function StepPictogram({ type, active }: { type: JourneyStep["icon"]; active: boolean }) {
  const cls = active ? "wb-animate-float" : "";
  switch (type) {
    case "idea":
      return <Lightbulb size={24} className={cls} aria-hidden="true" />;
    case "relay":
      return <Palette size={24} className={cls} aria-hidden="true" />;
    case "board":
      return <ClipboardCheck size={24} className={cls} aria-hidden="true" />;
    case "launch":
      return <Rocket size={24} className={cls} aria-hidden="true" />;
    case "profile":
      return <UserCheck size={24} className={cls} aria-hidden="true" />;
    case "apply":
      return <Sparkles size={24} className={cls} aria-hidden="true" />;
    case "contract":
      return <FileSignature size={24} className={cls} aria-hidden="true" />;
    case "payout":
      return <Wallet size={24} className={cls} aria-hidden="true" />;
  }
}

export function InteractiveJourneyDiagram() {
  const [role, setRole] = useState<RoleMode>("founder");
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);

  const steps = role === "founder" ? FOUNDER_STEPS : BUILDER_STEPS;
  const current = steps[activeIdx] ?? steps[0];

  useEffect(() => {
    if (!autoPlay) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % 4);
    }, 3600);
    return () => clearInterval(timer);
  }, [autoPlay, role]);

  function switchRole(next: RoleMode) {
    setRole(next);
    setActiveIdx(0);
  }

  return (
    <div className="space-y-10">
      {/* Role Toggle + Auto-Play Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex rounded-full border border-wb-line bg-wb-cream p-1.5">
          <button
            type="button"
            onClick={() => switchRole("founder")}
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
              role === "founder"
                ? "bg-wb-coral text-white shadow-sm"
                : "text-wb-muted hover:text-wb-ink"
            }`}
          >
            🚀 창업가 이용 순서
          </button>
          <button
            type="button"
            onClick={() => switchRole("builder")}
            className={`rounded-full px-5 py-2.5 text-sm font-bold transition ${
              role === "builder"
                ? "bg-wb-forest text-white shadow-sm"
                : "text-wb-muted hover:text-wb-ink"
            }`}
          >
            🛠 빌더 이용 순서
          </button>
        </div>

        <button
          type="button"
          onClick={() => setAutoPlay((v) => !v)}
          className="inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-white px-4 py-2 text-xs font-semibold text-wb-ink transition hover:bg-wb-cream"
        >
          {autoPlay ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
          {autoPlay ? "자동 재생 중" : "자동 재생 켜기"}
        </button>
      </div>

      {/* Animated 4-Step Connected Flow Diagram */}
      <div className="relative">
        {/* Desktop SVG Animated Connecting Track */}
        <svg
          className="pointer-events-none absolute left-0 right-0 top-[54px] hidden h-6 w-full lg:block"
          viewBox="0 0 1000 24"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <line x1="120" y1="12" x2="880" y2="12" stroke="#e6e8de" strokeWidth="3" strokeLinecap="round" />
          <line
            x1="120"
            y1="12"
            x2={120 + activeIdx * 253}
            y2="12"
            stroke="#e26352"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="wb-animate-dash transition-all duration-500"
          />
        </svg>

        <div className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, idx) => {
            const active = idx === activeIdx;
            const passed = idx < activeIdx;
            return (
              <button
                key={`${role}-${step.num}`}
                type="button"
                onClick={() => {
                  setActiveIdx(idx);
                  setAutoPlay(false);
                }}
                onMouseEnter={() => setActiveIdx(idx)}
                className={`group flex flex-col justify-between rounded-3xl border p-6 text-left transition-all duration-300 ${
                  active
                    ? "-translate-y-1.5 border-wb-coral bg-white shadow-[0_18px_40px_rgba(226,99,82,0.14)] ring-2 ring-wb-coral/15"
                    : "border-wb-line bg-white/90 hover:-translate-y-0.5 hover:border-wb-coral/40 hover:shadow-md"
                }`}
              >
                <div>
                  {/* Top Pictogram Node */}
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl transition-transform duration-300 ${
                        active
                          ? "scale-110 bg-wb-coral text-white shadow-sm"
                          : `${step.accentBg} ${step.accentText}`
                      }`}
                    >
                      <StepPictogram type={step.icon} active={active} />
                    </span>
                    <span
                      className={`rounded-full px-3 py-1 text-[11px] font-extrabold ${
                        active
                          ? "bg-wb-coral text-white"
                          : passed
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-wb-cream text-wb-muted"
                      }`}
                    >
                      {passed ? `STEP ${step.num} ✓` : `STEP ${step.num}`}
                    </span>
                  </div>

                  <p className="mt-4 text-[11px] font-bold text-wb-coral">{step.tag}</p>
                  <h2 className="mt-1 text-lg font-extrabold leading-snug tracking-tight text-wb-ink">
                    {step.title}
                  </h2>
                  <p className="mt-2 text-xs leading-5 text-wb-muted">{step.short}</p>
                </div>

                <div className="mt-5 border-t border-wb-line pt-3">
                  <span className="inline-flex rounded-full bg-wb-cream px-3 py-1 text-[11px] font-semibold text-wb-ink">
                    {step.pill}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Live Visual Stage Preview Card (Animates cleanly on each step change!) */}
      <div
        key={`${role}-${current.num}`}
        className="wb-animate-pop rounded-3xl border border-wb-line bg-wb-cream p-6 sm:p-8"
      >
        <div className="grid items-center gap-6 lg:grid-cols-[1.15fr_0.85fr]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-wb-coral px-3 py-1 text-xs font-bold text-white">
                STEP {current.num} · {current.tag}
              </span>
              <span className="rounded-full border border-wb-line bg-white px-3 py-1 text-xs font-semibold text-wb-ink">
                {current.pill}
              </span>
            </div>
            <h3 className="mt-3.5 text-xl font-extrabold tracking-tight text-wb-ink sm:text-2xl">
              {current.title}
            </h3>
            <p className="mt-2.5 text-sm leading-7 text-wb-muted">{current.detail}</p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href={role === "founder" ? "/studio" : "/projects"}
                className="inline-flex rounded-full bg-wb-coral px-5 py-2.5 text-xs font-bold text-white shadow-xs transition hover:bg-wb-coral-hover"
              >
                {role === "founder" ? "지금 내 아이디어 정리해 보기" : "모집 중인 프로젝트 보러 가기"}
              </Link>
              <button
                type="button"
                onClick={() => setActiveIdx((prev) => (prev + 1) % 4)}
                className="inline-flex rounded-full border border-wb-line bg-white px-4 py-2.5 text-xs font-bold text-wb-ink transition hover:bg-wb-ivory"
              >
                다음 단계 보기 →
              </button>
            </div>
          </div>

          {/* Animated Mini Flowchart Visual */}
          <div className="wb-card p-5 shadow-sm">
            <p className="text-xs font-bold text-wb-coral">{current.diagramLabel}</p>
            <div className="mt-4 space-y-2.5">
              {current.diagramChips.map((chip, i) => (
                <div
                  key={chip}
                  className="flex items-center justify-between rounded-2xl border border-wb-line bg-wb-ivory px-4 py-3 text-xs font-bold text-wb-ink"
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <span>{chip}</span>
                  <CheckCircle2 size={15} className="text-wb-coral" aria-hidden="true" />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Visual Two-Track Collaboration Infographic (창업가 ↔ 빌더가 만나는 구조) */}
      <section className="wb-card p-6 sm:p-8" aria-label="한눈에 보는 협업 도표">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="text-xs font-bold text-wb-coral">ONE-VIEW FLOW</p>
            <h2 className="mt-1 text-xl font-extrabold text-wb-ink">창업가와 빌더가 한곳에서 만나는 구조</h2>
          </div>
          <span className="text-xs text-wb-muted">중간에 흩어지지 않고 출시까지 한 줄로 이어져요</span>
        </div>

        <div className="grid items-center gap-3 md:grid-cols-5">
          <FlowNode icon={<Lightbulb size={18} />} label="창업가" title="AI 1분 기획" tone="coral" />
          <FlowNode icon={<Palette size={18} />} label="1단계 빌더" title="디자인 시안" tone="cream" />
          <FlowNode icon={<ShieldCheck size={18} />} label="체크포인트" title="버튼 확정 · 보호" tone="forest" />
          <FlowNode icon={<Code2 size={18} />} label="2단계 빌더" title="개발 바통 터치" tone="cream" />
          <FlowNode icon={<Rocket size={18} />} label="완료 · 정산" title="첫 서비스 런칭!" tone="coral" />
        </div>
      </section>
    </div>
  );
}

function FlowNode({
  icon,
  label,
  title,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  title: string;
  tone: "coral" | "cream" | "forest";
}) {
  const styles =
    tone === "coral"
      ? "border-[#f5c2b6] bg-[#fff4f1] text-wb-coral"
      : tone === "forest"
        ? "border-wb-forest bg-wb-forest text-white"
        : "border-wb-line bg-wb-cream text-wb-ink";

  return (
    <div className={`flex flex-col items-center rounded-2xl border p-4 text-center transition hover:-translate-y-1 ${styles}`}>
      <span className="wb-animate-float">{icon}</span>
      <span className={`mt-2 text-[10px] font-bold uppercase opacity-80`}>{label}</span>
      <span className="mt-0.5 text-xs font-extrabold">{title}</span>
    </div>
  );
}
