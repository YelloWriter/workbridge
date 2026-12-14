"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Code2,
  GripVertical,
  Hand,
  Layers,
  LayoutDashboard,
  Monitor,
  Palette,
  Pause,
  Play,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UsersRound,
} from "lucide-react";

const WEB_SLIDES = [
  {
    id: "home",
    url: "workbridge.kr",
    badge: "홈 · 첫 창업 히어로",
    title: "머릿속에만 있던 그거, 이제 진짜 꺼내 볼까요?",
    subtitle: "한 줄 아이디어를 입력하면 AI 기획서와 2-빌더 릴레이로 바로 연결돼요.",
    accentTag: "AI 런칭 스튜디오",
    chips: ["아이디어 정리", "웹사이트 만들기", "앱 만들기", "브랜드·디자인"],
    metrics: [
      { label: "출시 기간", value: "3주" },
      { label: "원본 소유", value: "100%" },
      { label: "기획서 비용", value: "0원" },
    ],
  },
  {
    id: "relay",
    url: "workbridge.kr/studio",
    badge: "2-빌더 릴레이 보드",
    title: "디자인 30% 확정 → 개발 70% 자동 바통 터치",
    subtitle: "체크포인트 보드에서 버튼 한 번으로 방향을 확정하고 안전하게 정산해요.",
    accentTag: "진행률 78%",
    chips: ["AI 기획 정리", "디자인 빌더 30%", "창업가 확인", "개발 빌더 70%"],
    metrics: [
      { label: "예상 예산", value: "380만원" },
      { label: "에스크로", value: "안전 보관" },
      { label: "산출물 백업", value: "30일" },
    ],
  },
  {
    id: "projects",
    url: "workbridge.kr/projects",
    badge: "프로젝트 · 빌더 매칭",
    title: "검증된 스타트업 빌더 20명과 바로 연결",
    subtitle: "디자인·웹·앱·AI 분야별 포트폴리오와 실제 리뷰 등급을 한눈에 비교해요.",
    accentTag: "모집 중 20건",
    chips: ["Next.js", "Flutter", "Figma", "Supabase"],
    metrics: [
      { label: "평균 별점", value: "4.9 ★" },
      { label: "정산 수수료", value: "10%" },
      { label: "매칭 속도", value: "평균 1일" },
    ],
  },
] as const;

const APP_SLIDES = [
  {
    id: "app-home",
    tab: "홈",
    title: "오늘의 런칭 현황",
    cardTitle: "모닝브루 원두 구독 MVP",
    pill: "2주차 · 개발 릴레이",
    progress: 72,
    note: "박도현 빌더가 정기결제 연동 보고를 올렸어요.",
    cta: "체크포인트 확인하기",
  },
  {
    id: "app-studio",
    tab: "AI 스튜디오",
    title: "1분 AI 기획서",
    cardTitle: "반려견 산책 메이트 앱",
    pill: "4주 앱 런칭 팩",
    progress: 100,
    note: "핵심 기능 4개 · 예상 예산 680만원 산정 완료!",
    cta: "바로 빌더 모집하기",
  },
  {
    id: "app-board",
    tab: "체크포인트",
    title: "버튼 한 번 방향 확정",
    cardTitle: "Figma 메인 시안 v2",
    pill: "창업가 확인 대기",
    progress: 55,
    note: "시안 확정 시 개발 빌더에게 자동으로 전달돼요.",
    cta: "이 시안으로 확정 ✓",
  },
  {
    id: "app-escrow",
    tab: "정산",
    title: "에스크로 안전 정산",
    cardTitle: "최종 납품 검수 완료",
    pill: "원본·도메인 이전",
    progress: 100,
    note: "체크리스트 5/5 통과 · 안전 정산이 완료됐어요.",
    cta: "산출물 다운로드",
  },
] as const;

export function DeviceMockupPreview({ deviceEnv }: { deviceEnv: string }) {
  const isApp = deviceEnv.includes("모바일 앱");
  const isAdmin = deviceEnv.includes("관리자");

  return (
    <div className="mt-4 overflow-hidden rounded-[24px] border border-wb-line bg-wb-ivory p-4 sm:p-6">
      {isAdmin ? (
        <AdminSplitMockup />
      ) : isApp ? (
        <MobileAppDragMockup />
      ) : (
        <ResponsiveWebDragMockup />
      )}
    </div>
  );
}

/** 1. 모바일·PC 반응형 웹: 자동 화면 넘김(GIF 느낌) + 마우스/터치 드래그 스와이프 */
function ResponsiveWebDragMockup() {
  const [index, setIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [dragX, setDragX] = useState(0);
  const startXRef = useRef<number | null>(null);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setIndex((prev) => (prev + 1) % WEB_SLIDES.length);
    }, 3000);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    startXRef.current = e.clientX;
    setAutoPlay(false);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (startXRef.current === null) return;
    const delta = e.clientX - startXRef.current;
    setDragX(Math.max(-90, Math.min(90, delta)));
  }

  function onPointerUp() {
    if (startXRef.current === null) return;
    if (dragX < -35) {
      setIndex((prev) => (prev + 1) % WEB_SLIDES.length);
    } else if (dragX > 35) {
      setIndex((prev) => (prev - 1 + WEB_SLIDES.length) % WEB_SLIDES.length);
    }
    startXRef.current = null;
    setDragX(0);
  }

  const slide = WEB_SLIDES[index];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#fff4f1] text-wb-coral">
            <Monitor size={15} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-extrabold text-wb-ink">WorkBridge 반응형 웹 미리보기 (PC + 모바일)</p>
            <p className="text-[11px] text-wb-muted">화면을 좌우로 드래그하거나 버튼으로 넘겨 보세요</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-full border border-wb-line bg-white px-2.5 py-1 text-[10px] font-bold text-wb-coral">
            <Hand size={11} aria-hidden="true" />
            드래그 지원
          </span>
          <button
            type="button"
            onClick={() => setAutoPlay((v) => !v)}
            className="wb-btn-pop inline-flex items-center gap-1 rounded-full border border-wb-line bg-white px-2.5 py-1 text-[10px] font-bold text-wb-ink"
          >
            {autoPlay ? <Pause size={10} aria-hidden="true" /> : <Play size={10} aria-hidden="true" />}
            {autoPlay ? "자동 넘김 중" : "자동 넘김"}
          </button>
        </div>
      </div>

      {/* Draggable Desktop + Mobile Mockup Stage */}
      <div
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative grid cursor-grab select-none gap-4 active:cursor-grabbing lg:grid-cols-[1.45fr_0.55fr]"
      >
        {/* Desktop Browser Frame */}
        <div
          className="overflow-hidden rounded-2xl border border-wb-line bg-white shadow-sm transition-transform duration-200"
          style={{ transform: `translateX(${dragX * 0.35}px)` }}
        >
          {/* Browser Chrome */}
          <div className="flex items-center justify-between border-b border-wb-line bg-wb-cream px-3.5 py-2">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-[#e26352]/70" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#e6b95c]/80" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#68a878]/80" />
            </div>
            <span className="rounded-full bg-white px-3 py-0.5 text-[10px] font-medium text-wb-muted border border-wb-line">
              {slide.url}
            </span>
            <span className="text-[10px] font-bold text-wb-coral">
              {index + 1} / {WEB_SLIDES.length}
            </span>
          </div>

          {/* Animated Screen Body */}
          <div key={slide.id} className="wb-animate-pop space-y-4 p-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-wb-ink">
                <span className="h-2 w-2 rounded-full bg-wb-coral" />
                WorkBridge
              </span>
              <span className="rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-[10px] font-bold text-wb-coral">
                {slide.badge}
              </span>
            </div>

            <div className="rounded-2xl bg-wb-forest p-4 text-white">
              <span className="inline-flex rounded-full bg-wb-coral px-2.5 py-0.5 text-[10px] font-bold text-white">
                {slide.accentTag}
              </span>
              <h4 className="mt-2.5 text-sm font-extrabold leading-snug sm:text-base">{slide.title}</h4>
              <p className="mt-1 text-[11px] leading-4 text-white/75">{slide.subtitle}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {slide.chips.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-white"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {slide.metrics.map((m) => (
                <div key={m.label} className="rounded-xl border border-wb-line bg-wb-ivory p-2.5 text-center">
                  <p className="text-[10px] text-wb-muted">{m.label}</p>
                  <p className="mt-0.5 text-xs font-extrabold text-wb-ink">{m.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Companion Mobile Responsive Frame */}
        <div
          className="hidden flex-col justify-between overflow-hidden rounded-[26px] border-2 border-wb-forest bg-white shadow-sm transition-transform duration-200 lg:flex"
          style={{ transform: `translateX(${dragX * 0.25}px)` }}
        >
          <div className="flex justify-center bg-wb-forest py-1.5">
            <span className="h-1.5 w-12 rounded-full bg-white/30" />
          </div>
          <div key={`${slide.id}-m`} className="wb-animate-pop flex flex-1 flex-col justify-between p-3.5">
            <div>
              <span className="rounded-full bg-wb-cream px-2 py-0.5 text-[9px] font-bold text-wb-coral">
                모바일 자동 대응
              </span>
              <p className="mt-2 text-xs font-extrabold leading-snug text-wb-ink">{slide.title}</p>
              <div className="mt-2.5 space-y-1.5">
                {slide.chips.slice(0, 3).map((c) => (
                  <div
                    key={c}
                    className="flex items-center justify-between rounded-lg border border-wb-line bg-wb-ivory px-2.5 py-1.5 text-[10px] font-semibold text-wb-ink"
                  >
                    <span>{c}</span>
                    <Sparkles size={10} className="text-wb-coral" />
                  </div>
                ))}
              </div>
            </div>
            <div className="mt-3 rounded-full bg-wb-coral py-1.5 text-center text-[10px] font-bold text-white">
              지금 바로 시작
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          {WEB_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                setAutoPlay(false);
                setIndex(idx);
              }}
              aria-label={`${s.badge} 화면 보기`}
              className={`h-2 rounded-full transition-all ${
                idx === index ? "w-7 bg-wb-coral" : "w-2 bg-wb-line hover:bg-wb-muted/50"
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setIndex((prev) => (prev - 1 + WEB_SLIDES.length) % WEB_SLIDES.length);
            }}
            className="wb-btn-pop inline-flex h-7 w-7 items-center justify-center rounded-full border border-wb-line bg-white text-wb-ink"
            aria-label="이전 예시 화면"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            onClick={() => {
              setAutoPlay(false);
              setIndex((prev) => (prev + 1) % WEB_SLIDES.length);
            }}
            className="wb-btn-pop inline-flex h-7 w-7 items-center justify-center rounded-full border border-wb-line bg-white text-wb-ink"
            aria-label="다음 예시 화면"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

/** 2. iOS/Android 모바일 앱: 폰 목업 자동 화면 넘김 + 옆으로 드래그해서 스와이프 */
function MobileAppDragMockup() {
  const [active, setActive] = useState(0);
  const [autoPlay, setAutoPlay] = useState(true);
  const [dragX, setDragX] = useState(0);
  const startXRef = useRef<number | null>(null);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % APP_SLIDES.length);
    }, 2600);
    return () => window.clearInterval(timer);
  }, [autoPlay]);

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    startXRef.current = e.clientX;
    setAutoPlay(false);
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (startXRef.current === null) return;
    setDragX(Math.max(-80, Math.min(80, e.clientX - startXRef.current)));
  }

  function onPointerUp() {
    if (startXRef.current === null) return;
    if (dragX < -30) setActive((p) => (p + 1) % APP_SLIDES.length);
    else if (dragX > 30) setActive((p) => (p - 1 + APP_SLIDES.length) % APP_SLIDES.length);
    startXRef.current = null;
    setDragX(0);
  }

  const slide = APP_SLIDES[active];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#fff4f1] text-wb-coral">
            <Smartphone size={15} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-extrabold text-wb-ink">WorkBridge 모바일 앱 미리보기 (iOS · Android)</p>
            <p className="text-[11px] text-wb-muted">폰 화면을 좌우로 드래그하거나 탭을 눌러 화면 전환을 확인해 보세요</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAutoPlay((v) => !v)}
          className="wb-btn-pop inline-flex items-center gap-1 rounded-full border border-wb-line bg-white px-2.5 py-1 text-[10px] font-bold text-wb-ink"
        >
          {autoPlay ? <Pause size={10} aria-hidden="true" /> : <Play size={10} aria-hidden="true" />}
          {autoPlay ? "자동 재생 중" : "화면 재생"}
        </button>
      </div>

      <div className="grid items-center gap-5 md:grid-cols-[240px_1fr]">
        {/* Interactive Phone Frame */}
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="mx-auto w-[236px] cursor-grab select-none overflow-hidden rounded-[34px] border-[5px] border-wb-forest bg-white shadow-[0_18px_36px_rgba(39,45,40,0.18)] active:cursor-grabbing"
        >
          {/* Dynamic Island */}
          <div className="flex items-center justify-between bg-wb-ivory px-4 pb-1 pt-2 text-[9px] font-bold text-wb-ink">
            <span>9:41</span>
            <span className="h-3.5 w-14 rounded-full bg-wb-forest" />
            <span>5G</span>
          </div>

          <div
            key={slide.id}
            className="wb-animate-pop space-y-3 p-4"
            style={{ transform: `translateX(${dragX * 0.45}px)` }}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-wb-coral">WorkBridge App</span>
              <span className="rounded-full bg-wb-cream px-2 py-0.5 text-[9px] font-bold text-wb-muted">
                {slide.tab}
              </span>
            </div>
            <h4 className="text-sm font-extrabold text-wb-ink">{slide.title}</h4>

            <div className="rounded-2xl border border-wb-line bg-wb-ivory p-3">
              <span className="inline-flex rounded-full bg-[#fff4f1] px-2 py-0.5 text-[9px] font-bold text-wb-coral">
                {slide.pill}
              </span>
              <p className="mt-1.5 text-xs font-extrabold text-wb-ink">{slide.cardTitle}</p>
              <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#eae6dc]">
                <div
                  className="wb-shimmer h-full rounded-full bg-gradient-to-r from-[#f08b78] to-wb-coral transition-all duration-500"
                  style={{ width: `${slide.progress}%` }}
                />
              </div>
              <p className="mt-2 text-[10px] leading-4 text-wb-muted">{slide.note}</p>
            </div>

            <div className="rounded-full bg-wb-coral py-2 text-center text-[11px] font-bold text-white shadow-xs">
              {slide.cta}
            </div>
          </div>

          {/* App Bottom Tab Bar */}
          <div className="grid grid-cols-4 border-t border-wb-line bg-white px-2 py-2">
            {APP_SLIDES.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActive(idx);
                }}
                className={`rounded-lg py-1 text-[9px] font-bold transition ${
                  idx === active ? "bg-[#fff4f1] text-wb-coral" : "text-wb-muted"
                }`}
              >
                {s.tab}
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Interactive Screen Cards */}
        <div className="grid gap-2.5 sm:grid-cols-2">
          {APP_SLIDES.map((s, idx) => {
            const isCurrent = idx === active;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => {
                  setAutoPlay(false);
                  setActive(idx);
                }}
                className={`wb-chip-lift rounded-2xl border p-3.5 text-left transition ${
                  isCurrent
                    ? "border-2 border-wb-coral bg-white shadow-sm"
                    : "border-wb-line bg-white/80 hover:bg-white"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-wb-coral">화면 0{idx + 1} · {s.tab}</span>
                  {isCurrent && <span className="h-2 w-2 rounded-full bg-wb-coral wb-animate-float" />}
                </div>
                <p className="mt-1.5 text-xs font-extrabold text-wb-ink">{s.title}</p>
                <p className="mt-1 text-[11px] leading-4 text-wb-muted">{s.note}</p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/** 3. 반응형 웹 + 관리자: 드래그 스플릿 슬라이더 (사용자 웹 ⟷ 관리자 대시보드 실시간 비교) */
function AdminSplitMockup() {
  const [split, setSplit] = useState(52);
  const [autoGlide, setAutoGlide] = useState(true);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (!autoGlide) return;
    let frame = 0;
    const timer = window.setInterval(() => {
      frame += 1;
      // Gentle sine wave between 28% and 74%
      const next = Math.round(51 + Math.sin(frame * 0.25) * 23);
      setSplit(next);
    }, 120);
    return () => window.clearInterval(timer);
  }, [autoGlide]);

  function updateFromClientX(clientX: number) {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplit(Math.max(15, Math.min(85, Math.round(pct))));
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    draggingRef.current = true;
    setAutoGlide(false);
    e.currentTarget.setPointerCapture(e.pointerId);
    updateFromClientX(e.clientX);
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (!draggingRef.current) return;
    updateFromClientX(e.clientX);
  }

  function onPointerUp() {
    draggingRef.current = false;
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-[#fff4f1] text-wb-coral">
            <LayoutDashboard size={15} aria-hidden="true" />
          </span>
          <div>
            <p className="text-xs font-extrabold text-wb-ink">사용자 웹 ⟷ 관리자 대시보드 비교 미리보기</p>
            <p className="text-[11px] text-wb-muted">가운데 핸들을 좌우로 드래그해 두 화면 구성을 비교해 보세요</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setAutoGlide((v) => !v)}
          className="wb-btn-pop inline-flex items-center gap-1 rounded-full border border-wb-line bg-white px-2.5 py-1 text-[10px] font-bold text-wb-ink"
        >
          {autoGlide ? <Pause size={10} aria-hidden="true" /> : <Play size={10} aria-hidden="true" />}
          {autoGlide ? "자동 스캔 중" : "자동 비교"}
        </button>
      </div>

      {/* Draggable Split-Screen Comparison */}
      <div
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        className="relative h-[250px] w-full cursor-ew-resize select-none overflow-hidden rounded-2xl border border-wb-line bg-white shadow-sm sm:h-[268px]"
      >
        {/* Base Layer (Right Side): WorkBridge Admin Dashboard */}
        <div className="absolute inset-0 flex flex-col justify-between bg-wb-forest p-5 text-white">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-bold text-[#f1a896]">
              <LayoutDashboard size={11} /> 관리자 대시보드 (/admin)
            </span>
            <span className="text-[10px] text-white/70">실시간 운영 현황</span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <div className="rounded-xl border border-white/15 bg-white/10 p-3">
              <UsersRound size={14} className="text-[#f1a896]" />
              <p className="mt-1.5 text-[10px] text-white/70">전체 회원</p>
              <p className="text-base font-extrabold">40명</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3">
              <Layers size={14} className="text-[#f1a896]" />
              <p className="mt-1.5 text-[10px] text-white/70">진행·모집 프로젝트</p>
              <p className="text-base font-extrabold">22건</p>
            </div>
            <div className="rounded-xl border border-white/15 bg-white/10 p-3">
              <ShieldCheck size={14} className="text-[#f1a896]" />
              <p className="mt-1.5 text-[10px] text-white/70">에스크로·정산</p>
              <p className="text-base font-extrabold">780만원</p>
            </div>
          </div>

          <div className="space-y-1.5 rounded-xl border border-white/15 bg-white/10 p-3 text-[11px]">
            <div className="flex items-center justify-between">
              <span className="font-semibold">모닝브루 원두 구독 웹 MVP</span>
              <span className="rounded-full bg-wb-coral px-2 py-0.5 text-[9px] font-bold">에스크로 보관</span>
            </div>
            <div className="flex items-center justify-between text-white/75">
              <span>포켓워크 필라테스 수강권 웹</span>
              <span className="rounded-full bg-emerald-500/30 px-2 py-0.5 text-[9px] font-bold text-emerald-200">정산 완료</span>
            </div>
          </div>
        </div>

        {/* Clipped Top Layer (Left Side): WorkBridge User-Facing Web */}
        <div
          className="absolute inset-0 flex flex-col justify-between bg-wb-ivory p-5 text-wb-ink"
          style={{ clipPath: `inset(0 ${100 - split}% 0 0)` }}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-white px-3 py-1 text-[10px] font-bold text-wb-coral">
              <Sparkles size={11} /> 창업가 · 빌더 서비스 화면
            </span>
            <span className="text-[10px] text-wb-muted">workbridge.kr</span>
          </div>

          <div className="rounded-2xl border border-wb-line bg-white p-4 shadow-xs">
            <p className="text-xs font-extrabold text-wb-ink">AI 기획서 · 2-빌더 릴레이</p>
            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-wb-cream">
              <div className="h-full w-4/5 rounded-full bg-wb-coral" />
            </div>
            <div className="mt-3 grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
              <div className="rounded-xl bg-[#fff4f1] p-2 text-wb-coral">
                <Palette size={13} className="mx-auto mb-1" />
                디자인 30%
              </div>
              <div className="rounded-xl bg-[#fef9ec] p-2 text-[#9a6a1a]">
                <CheckCircle2 size={13} className="mx-auto mb-1" />
                창업가 확인
              </div>
              <div className="rounded-xl bg-wb-cream p-2 text-wb-ink">
                <Code2 size={13} className="mx-auto mb-1" />
                개발 70%
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-semibold text-wb-muted">
            <span className="rounded-full bg-white px-2.5 py-1 border border-wb-line">예상 기간 3주</span>
            <span className="rounded-full bg-white px-2.5 py-1 border border-wb-line">에스크로 보호</span>
          </div>
        </div>

        {/* Glowing Coral Drag Handle */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 z-10 w-0.5 bg-wb-coral shadow-[0_0_12px_rgba(226,99,82,0.8)]"
          style={{ left: `${split}%` }}
        >
          <span className="absolute left-1/2 top-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white bg-wb-coral text-white shadow-md">
            <GripVertical size={15} />
          </span>
        </div>
      </div>
    </div>
  );
}
