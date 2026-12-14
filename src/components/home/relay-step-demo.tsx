"use client";

import { useEffect, useState } from "react";
import { Check, CheckCircle2, Code2, MousePointer2, Palette, Rocket, Sparkles, Star } from "lucide-react";

/**
 * Interactive 60fps looping screen demo with animated mouse cursor + click ripple
 * for each of the 4 Duo Relay stages on the Home page.
 */
export function RelayStepDemo({ stageIndex }: { stageIndex: number }) {
  const [beat, setBeat] = useState(0);

  useEffect(() => {
    setBeat(0);
    const timer = window.setInterval(() => {
      setBeat((prev) => (prev + 1) % 4);
    }, 1350);
    return () => window.clearInterval(timer);
  }, [stageIndex]);

  const url =
    stageIndex === 0
      ? "workbridge.kr/studio"
      : stageIndex === 1
        ? "workbridge.kr/partners"
        : stageIndex === 2
          ? "workbridge.kr/workspace/checkpoint"
          : "workbridge.kr/workspace/launch";

  const label =
    stageIndex === 0
      ? "LIVE DEMO · AI 기획서 생성 화면"
      : stageIndex === 1
        ? "LIVE DEMO · 디자인 빌더 선택 화면"
        : stageIndex === 2
          ? "LIVE DEMO · 체크포인트 방향 확정 화면"
          : "LIVE DEMO · 개발 빌더 검수·출시 화면";

  return (
    <div className="mt-5 overflow-hidden rounded-[22px] border border-wb-line bg-white shadow-[0_10px_28px_rgba(44,50,44,0.06)]">
      {/* Crisp Mini Browser Top Chrome */}
      <div className="flex items-center justify-between border-b border-wb-line bg-wb-cream/90 px-4 py-2">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#e26352]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#e6b95c]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#68a878]" />
        </div>
        <span className="rounded-full border border-wb-line bg-white px-3 py-0.5 text-[10px] font-semibold text-wb-muted">
          {url}
        </span>
        <span className="inline-flex items-center gap-1 text-[10px] font-extrabold text-wb-coral">
          <span className="h-1.5 w-1.5 rounded-full bg-wb-coral wb-animate-float" />
          <span className="hidden sm:inline">{label}</span>
          <span className="sm:hidden">LIVE</span>
        </span>
      </div>

      {/* Animated Screen Stage */}
      <div className="relative min-h-[230px] overflow-hidden bg-wb-ivory/70 p-4 sm:min-h-[248px] sm:p-5">
        {stageIndex === 0 && <Step01StudioDemo beat={beat} />}
        {stageIndex === 1 && <Step02DesignerDemo beat={beat} />}
        {stageIndex === 2 && <Step03FounderConfirmDemo beat={beat} />}
        {stageIndex === 3 && <Step04DeveloperLaunchDemo beat={beat} />}
      </div>
    </div>
  );
}

/** Floating Animated Mouse Cursor with Click Ripple */
function AnimatedCursor({
  left,
  top,
  clicking,
}: {
  left: string;
  top: string;
  clicking?: boolean;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute z-30 transition-all duration-700 ease-in-out"
      style={{ left, top }}
    >
      {clicking && (
        <span className="wb-pulse-ring absolute -left-2.5 -top-2.5 h-8 w-8 rounded-full border-2 border-wb-coral bg-wb-coral/25" />
      )}
      <div
        className={`relative flex items-center justify-center transition-transform duration-150 ${
          clicking ? "scale-90" : "scale-100"
        }`}
      >
        <MousePointer2
          size={22}
          className="fill-wb-forest text-white drop-shadow-[0_3px_6px_rgba(0,0,0,0.35)]"
        />
      </div>
    </div>
  );
}

/** STEP 01: AI 기획 정리 — 아이디어 입력 -> 버튼 클릭 -> 기획서·견적 카드 자동 완성 */
function Step01StudioDemo({ beat }: { beat: number }) {
  const cursorPos =
    beat === 0
      ? { left: "36%", top: "28%", clicking: false }
      : beat === 1
        ? { left: "89%", top: "28%", clicking: true }
        : { left: "78%", top: "76%", clicking: false };

  return (
    <div className="relative space-y-3.5">
      <AnimatedCursor {...cursorPos} />

      <div className="rounded-2xl border border-wb-line bg-white p-3.5 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px] font-bold text-wb-muted">1단계 · 한 줄 아이디어 입력</span>
          <span className="rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-[10px] font-bold text-wb-coral">
            AI 런칭 스튜디오
          </span>
        </div>
        <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div
            className={`flex-1 rounded-xl border px-3 py-2 text-xs font-semibold transition-all duration-300 ${
              beat >= 0 ? "border-wb-coral/50 bg-wb-ivory text-wb-ink" : "border-wb-line bg-white text-wb-muted"
            }`}
          >
            &ldquo;동네 반려견 산책 매칭 및 실시간 위치 공유 앱을 만들고 싶어요&rdquo;
          </div>
          <span
            className={`inline-flex shrink-0 items-center justify-center gap-1 rounded-full px-4 py-2 text-[11px] font-extrabold text-white transition-all duration-200 ${
              beat === 1
                ? "scale-95 bg-wb-coral-hover ring-4 ring-wb-coral/30"
                : "bg-wb-coral"
            }`}
          >
            <Sparkles size={12} />
            내 기획서 만들어보기!
          </span>
        </div>
      </div>

      {/* Generated Blueprint Cards Pop In on beat >= 2 */}
      <div
        className={`grid gap-2.5 transition-all duration-500 sm:grid-cols-3 ${
          beat >= 2 ? "translate-y-0 opacity-100" : "translate-y-3 opacity-35"
        }`}
      >
        <div className="rounded-2xl border border-wb-line bg-white p-3">
          <span className="text-[10px] font-bold text-wb-coral">핵심 기능 (Must)</span>
          <p className="mt-1 text-xs font-extrabold text-wb-ink">반려견 프로필 · 위치 공유 · 채팅</p>
        </div>
        <div className="rounded-2xl border border-wb-line bg-white p-3">
          <span className="text-[10px] font-bold text-[#9a6a1a]">예상 견적 · 기간</span>
          <p className="mt-1 text-xs font-extrabold text-wb-ink">380만원 · 약 3주 출시</p>
        </div>
        <div
          className={`rounded-2xl border p-3 transition-all ${
            beat === 3 ? "border-emerald-300 bg-emerald-50/80" : "border-wb-line bg-white"
          }`}
        >
          <span className="text-[10px] font-bold text-emerald-700">상태</span>
          <p className="mt-1 flex items-center gap-1 text-xs font-extrabold text-emerald-800">
            <CheckCircle2 size={13} />
            {beat === 3 ? "기획서 1분 완성!" : "화면 흐름 정리 중…"}
          </p>
        </div>
      </div>
    </div>
  );
}

/** STEP 02: 디자인 빌더 — 디자이너 선택 -> 잠시 확대 프리뷰 -> 마우스 이동 후 '디자이너 선택하기' 클릭! */
function Step02DesignerDemo({ beat }: { beat: number }) {
  const expanded = beat >= 1;
  const clicked = beat >= 2;
  const cursorPos =
    beat === 0
      ? { left: "24%", top: "48%", clicking: true }
      : beat === 1
        ? { left: "54%", top: "46%", clicking: false }
        : beat === 2
          ? { left: "78%", top: "78%", clicking: true }
          : { left: "80%", top: "76%", clicking: false };

  return (
    <div className="relative">
      <AnimatedCursor {...cursorPos} />

      {/* Background Designer Grid */}
      <div
        className={`grid gap-2.5 transition-all duration-500 sm:grid-cols-3 ${
          expanded ? "scale-[0.97] opacity-40 blur-[1px]" : "scale-100 opacity-100"
        }`}
      >
        {[
          { name: "이지원", role: "UI/UX · 디자인 시스템", exp: "7년", rating: "4.9", highlight: true },
          { name: "최수진", role: "모바일 UX · 프로토타입", exp: "5년", rating: "4.8", highlight: false },
          { name: "한예리", role: "브랜딩 · 랜딩페이지", exp: "6년", rating: "4.9", highlight: false },
        ].map((d) => (
          <div
            key={d.name}
            className={`rounded-2xl border bg-white p-3.5 transition ${
              d.highlight && beat === 0
                ? "border-2 border-wb-coral shadow-md"
                : "border-wb-line"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#fff4f1] text-xs font-extrabold text-wb-coral">
                {d.name.slice(0, 1)}
              </span>
              <span className="inline-flex items-center gap-0.5 text-[10px] font-bold text-amber-600">
                <Star size={10} className="fill-amber-400 text-amber-400" />
                {d.rating}
              </span>
            </div>
            <p className="mt-2 text-xs font-extrabold text-wb-ink">{d.name} 빌더</p>
            <p className="text-[10px] text-wb-muted">{d.role} · 경력 {d.exp}</p>
            <div className="mt-2.5 rounded-full bg-wb-cream py-1 text-center text-[10px] font-bold text-wb-ink">
              포트폴리오 확대 보기
            </div>
          </div>
        ))}
      </div>

      {/* Expanded Focused Designer Spotlight Overlay (beat >= 1) */}
      {expanded && (
        <div className="wb-animate-pop absolute inset-0 z-20 flex items-center justify-center p-1">
          <div className="grid w-full max-w-xl items-center gap-3.5 rounded-2xl border-2 border-wb-coral bg-white p-3.5 shadow-[0_18px_40px_rgba(226,99,82,0.2)] sm:grid-cols-[150px_1fr]">
            <div className="overflow-hidden rounded-xl border border-wb-line bg-wb-cream">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/portfolio/pf-design-kit.png"
                alt="이지원 디자이너 대표 포트폴리오"
                className="h-28 w-full object-cover sm:h-32"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <span className="rounded-full bg-[#fff4f1] px-2 py-0.5 text-[10px] font-extrabold text-wb-coral">
                    최우수 디자인 빌더
                  </span>
                  <h4 className="mt-1 text-sm font-extrabold text-wb-ink">이지원 · 경력 7년 (4.9★)</h4>
                </div>
                <Palette size={16} className="text-wb-coral" />
              </div>
              <p className="text-[11px] leading-4 text-wb-muted">
                개발자가 바로 구현할 수 있는 Figma 컴포넌트 디자인 시스템을 1주 안에 완성해 드려요.
              </p>
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-bold text-wb-ink">디자인 릴레이 · 예산 30%</span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-[11px] font-extrabold text-white transition-all ${
                    beat === 3
                      ? "bg-emerald-600 shadow-sm"
                      : clicked
                        ? "scale-95 bg-wb-coral-hover ring-4 ring-wb-coral/30"
                        : "bg-wb-coral"
                  }`}
                >
                  {beat === 3 ? (
                    <>
                      <Check size={12} /> 디자이너 선택 완료!
                    </>
                  ) : (
                    "디자이너 선택하기"
                  )}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** STEP 03: 창업가 확인 — 시안 확대 확인 -> 마우스 이동 후 '이 시안으로 방향 확정' 클릭! */
function Step03FounderConfirmDemo({ beat }: { beat: number }) {
  const zoomed = beat === 1;
  const confirmed = beat >= 2;
  const cursorPos =
    beat === 0
      ? { left: "26%", top: "45%", clicking: false }
      : beat === 1
        ? { left: "30%", top: "48%", clicking: true }
        : beat === 2
          ? { left: "76%", top: "74%", clicking: true }
          : { left: "78%", top: "70%", clicking: false };

  return (
    <div className="relative grid items-center gap-4 sm:grid-cols-[200px_1fr]">
      <AnimatedCursor {...cursorPos} />

      <div
        className={`overflow-hidden rounded-2xl border-2 bg-white shadow-xs transition-all duration-500 ${
          zoomed ? "scale-105 border-wb-coral shadow-lg" : "scale-100 border-wb-line"
        }`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/portfolio/pf-pet-app.png"
          alt="제출된 모바일 앱 시안 미리보기"
          className="h-36 w-full object-cover"
        />
        <div className="flex items-center justify-between bg-white px-3 py-2 text-[10px] font-bold">
          <span className="text-wb-ink">메인 시안 v2.fig</span>
          <span className="text-wb-coral">{zoomed ? "확대 확인 중" : "시안 도착"}</span>
        </div>
      </div>

      <div className="space-y-3 rounded-2xl border border-wb-line bg-white p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-[#fef8eb] px-2.5 py-0.5 text-[10px] font-extrabold text-[#9a6a1a]">
            체크포인트 보드 · 창업가 확인
          </span>
          <span className="text-[10px] text-wb-muted">방금 도착</span>
        </div>
        <p className="text-xs font-extrabold text-wb-ink">
          &ldquo;이지원 디자이너가 최종 Figma 시안을 올렸어요. 이대로 개발에 넘길까요?&rdquo;
        </p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="text-[11px] font-semibold text-wb-muted">
            {beat === 3 ? "개발 빌더에게 자동 핸드오프 완료!" : "버튼 한 번으로 방향 확정"}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-4 py-2 text-[11px] font-extrabold text-white transition-all ${
              beat === 3
                ? "bg-emerald-600 shadow-sm"
                : confirmed
                  ? "scale-95 bg-wb-coral-hover ring-4 ring-wb-coral/30"
                  : "bg-wb-coral"
            }`}
          >
            <CheckCircle2 size={13} />
            {beat === 3 ? "방향 확정 · 개발 전달 완료!" : "이 시안으로 방향 확정"}
          </span>
        </div>
      </div>
    </div>
  );
}

/** STEP 04: 개발 빌더 — 검수 체크리스트 자동 체크 -> 최종 납품 승인 & 출시 완료! */
function Step04DeveloperLaunchDemo({ beat }: { beat: number }) {
  const cursorPos =
    beat === 0
      ? { left: "26%", top: "36%", clicking: true }
      : beat === 1
        ? { left: "26%", top: "64%", clicking: true }
        : beat === 2
          ? { left: "76%", top: "74%", clicking: true }
          : { left: "78%", top: "70%", clicking: false };

  const checks = [
    { label: "반응형 웹 · 모바일 화면 검수", done: beat >= 0 },
    { label: "로그인 · 토스페이먼츠 결제 동작", done: beat >= 1 },
    { label: "GitHub 원본 코드 · 도메인 소유권 이전", done: beat >= 2 },
  ];

  return (
    <div className="relative grid items-center gap-4 sm:grid-cols-2">
      <AnimatedCursor {...cursorPos} />

      <div className="space-y-2 rounded-2xl border border-wb-line bg-white p-4">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-wb-forest">
            <Code2 size={13} /> AI 런칭 검수 체크리스트
          </span>
          <span className="text-[10px] font-bold text-wb-coral">예산 70%</span>
        </div>
        <ul className="space-y-2 pt-1">
          {checks.map((c) => (
            <li
              key={c.label}
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[11px] font-bold transition-all ${
                c.done
                  ? "border-emerald-200 bg-emerald-50/70 text-emerald-900"
                  : "border-wb-line bg-wb-ivory text-wb-muted"
              }`}
            >
              <span
                className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${
                  c.done ? "bg-emerald-600 text-white" : "border border-wb-line bg-white"
                }`}
              >
                {c.done && <Check size={10} />}
              </span>
              <span>{c.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col justify-between space-y-3 rounded-2xl border border-wb-line bg-white p-4">
        <div>
          <span className="rounded-full bg-[#eef7f1] px-2.5 py-0.5 text-[10px] font-extrabold text-[#2f7d4e]">
            김서준 개발 빌더 · 최종 납품
          </span>
          <h4 className="mt-2 text-sm font-extrabold text-wb-ink">
            {beat === 3 ? "🎉 내 첫 서비스가 출시되었어요!" : "확정된 시안으로 웹 MVP 구현 완료"}
          </h4>
          <p className="mt-1 text-[11px] leading-5 text-wb-muted">
            {beat === 3
              ? "에스크로 안전 정산 완료 · 원본 코드와 도메인이 100% 이전되었습니다."
              : "모든 런칭 체크리스트를 확인한 뒤 안전하게 정산을 승인해 주세요."}
          </p>
        </div>

        <span
          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-extrabold text-white transition-all ${
            beat === 3
              ? "bg-emerald-600 shadow-md"
              : beat === 2
                ? "scale-95 bg-wb-coral-hover ring-4 ring-wb-coral/30"
                : "bg-wb-forest"
          }`}
        >
          <Rocket size={13} />
          {beat === 3 ? "출시 · 안전 정산 완료!" : "최종 납품 승인 & 안전 정산"}
        </span>
      </div>
    </div>
  );
}
