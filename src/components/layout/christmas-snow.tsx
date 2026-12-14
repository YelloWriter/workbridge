"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Gift, Snowflake, Sparkles, X } from "lucide-react";

type Flake = {
  id: number;
  left: string;
  size: number;
  duration: string;
  delay: string;
  opacity: number;
  drift: string;
};

const SNOWFLAKES: Flake[] = [
  { id: 1, left: "3%", size: 10, duration: "11s", delay: "0s", opacity: 0.72, drift: "18px" },
  { id: 2, left: "8%", size: 6, duration: "14s", delay: "-3s", opacity: 0.5, drift: "-14px" },
  { id: 3, left: "14%", size: 12, duration: "12.5s", delay: "-6s", opacity: 0.65, drift: "22px" },
  { id: 4, left: "19%", size: 7, duration: "15s", delay: "-1.5s", opacity: 0.45, drift: "-18px" },
  { id: 5, left: "25%", size: 11, duration: "10.5s", delay: "-4.5s", opacity: 0.7, drift: "15px" },
  { id: 6, left: "31%", size: 6, duration: "13.5s", delay: "-8s", opacity: 0.48, drift: "-16px" },
  { id: 7, left: "37%", size: 13, duration: "11.8s", delay: "-2s", opacity: 0.62, drift: "20px" },
  { id: 8, left: "43%", size: 7, duration: "14.5s", delay: "-9s", opacity: 0.5, drift: "-12px" },
  { id: 9, left: "49%", size: 10, duration: "12s", delay: "-5s", opacity: 0.68, drift: "16px" },
  { id: 10, left: "55%", size: 6, duration: "15.5s", delay: "-10s", opacity: 0.45, drift: "-20px" },
  { id: 11, left: "61%", size: 12, duration: "11.2s", delay: "-3.5s", opacity: 0.7, drift: "19px" },
  { id: 12, left: "67%", size: 8, duration: "13.8s", delay: "-7s", opacity: 0.55, drift: "-15px" },
  { id: 13, left: "73%", size: 11, duration: "10.8s", delay: "-1s", opacity: 0.66, drift: "14px" },
  { id: 14, left: "79%", size: 6, duration: "14.2s", delay: "-6.5s", opacity: 0.48, drift: "-17px" },
  { id: 15, left: "85%", size: 13, duration: "12.2s", delay: "-4s", opacity: 0.65, drift: "21px" },
  { id: 16, left: "91%", size: 8, duration: "13s", delay: "-8.5s", opacity: 0.58, drift: "-14px" },
  { id: 17, left: "96%", size: 10, duration: "11.5s", delay: "-2.5s", opacity: 0.68, drift: "12px" },
  { id: 18, left: "22%", size: 9, duration: "16s", delay: "-11s", opacity: 0.52, drift: "16px" },
  { id: 19, left: "52%", size: 9, duration: "15s", delay: "-12s", opacity: 0.52, drift: "-16px" },
  { id: 20, left: "82%", size: 7, duration: "16.5s", delay: "-13s", opacity: 0.46, drift: "14px" },
];

export function ChristmasTopRibbon() {
  const [visible, setVisible] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setModalOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalOpen]);

  if (!visible) return null;

  return (
    <>
      <div className="relative z-40 overflow-hidden border-b border-white/10 bg-gradient-to-r from-[#1d2b22] via-[#283b2e] to-[#2e201f] text-white shadow-sm">
        {/* Twinkling fairy lights along top edge */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0.5 flex justify-around px-6 opacity-90"
        >
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className="wb-twinkle h-2 w-2 rounded-full"
              style={{
                backgroundColor: i % 3 === 0 ? "#f6c967" : i % 3 === 1 ? "#f18a77" : "#ffffff",
                animationDelay: `${(i % 4) * 0.4}s`,
              }}
            />
          ))}
        </div>

        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2.5 px-12 py-3 text-center text-xs font-semibold sm:gap-3.5 sm:py-3.5 sm:text-sm">
          <span className="inline-flex items-center gap-1 rounded-full bg-wb-coral px-3 py-1 text-[11px] font-extrabold text-white shadow-xs">
            <Sparkles size={11} aria-hidden="true" />
            CHRISTMAS EVENT
          </span>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="cursor-pointer font-bold text-white transition hover:text-[#f6c967]"
          >
            Merry WorkBridge 🎄 1인 창업가 첫 런칭 팩{" "}
            <strong className="text-[#f6c967]">20% 할인</strong> + 빌더 첫 완료{" "}
            <strong className="text-[#f6c967]">50% 페이백</strong>
          </button>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="wb-btn-pop inline-flex items-center gap-1 rounded-full border border-white/25 bg-white/15 px-3.5 py-1 text-[11px] font-extrabold text-white backdrop-blur-xs hover:bg-white/25"
          >
            <Gift size={12} aria-hidden="true" />
            이벤트 자세히 보기
          </button>
          <button
            type="button"
            onClick={() => setVisible(false)}
            aria-label="크리스마스 배너 닫기"
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-white/65 transition hover:bg-white/15 hover:text-white"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Top Banner Linked Holiday Promotion Modal */}
      {modalOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label="WorkBridge 크리스마스 홀리데이 이벤트 안내"
            className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/55 px-4 pb-8 pt-6 backdrop-blur-[2px] sm:pt-12"
            onClick={() => setModalOpen(false)}
          >
            <div
              className="wb-animate-pop relative w-full max-w-[460px] overflow-hidden rounded-[28px] border border-wb-line bg-white shadow-[0_28px_70px_rgba(0,0,0,0.3)]"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Festive Pine Header */}
              <div className="relative overflow-hidden bg-gradient-to-br from-[#1f2e24] via-[#27382c] to-[#342321] px-6 pb-7 pt-7 text-center text-white">
                <div aria-hidden="true" className="pointer-events-none absolute -left-8 -top-8 h-32 w-32 rounded-full bg-[#f6c967]/20 blur-2xl" />
                <div aria-hidden="true" className="pointer-events-none absolute -bottom-8 -right-8 h-32 w-32 rounded-full bg-wb-coral/25 blur-2xl" />
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="이벤트 팝업 닫기"
                  className="absolute right-3.5 top-3.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                >
                  <X size={16} />
                </button>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-wb-coral px-3 py-1 text-[11px] font-extrabold text-white shadow-xs">
                  🎄 12월 한정 홀리데이 프로모션
                </span>
                <h2 className="mt-3.5 text-2xl font-extrabold leading-snug tracking-tight">
                  올겨울 첫 런칭,
                  <br />
                  WorkBridge가 함께 쏩니다!
                </h2>
                <p className="mt-2 text-xs leading-5 text-white/80">
                  12월 31일까지 AI 기획서를 만들고 첫 프로젝트를 시작하는 창업가와 빌더 모두에게 특별 혜택을 드려요.
                </p>
              </div>

              {/* Dual Perk Cards */}
              <div className="space-y-3 bg-wb-ivory p-5 sm:p-6">
                <div className="rounded-2xl border border-[#f3c4b9] bg-white p-4 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-[11px] font-extrabold text-wb-coral">
                      창업가 혜택
                    </span>
                    <span className="text-sm font-extrabold text-wb-coral">20% 할인</span>
                  </div>
                  <p className="mt-2 text-sm font-extrabold text-wb-ink">
                    1인 창업가 첫 런칭 팩 20% 크리스마스 할인
                  </p>
                  <p className="mt-1 text-xs leading-5 text-wb-muted">
                    AI 기획서 무료 생성 후 1주 랜딩·3주 웹 MVP·4주 앱 런칭 팩 첫 발주 시 자동 적용돼요.
                  </p>
                </div>

                <div className="rounded-2xl border border-wb-line bg-white p-4 shadow-2xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[#eef7f1] px-2.5 py-0.5 text-[11px] font-extrabold text-[#2f7d4e]">
                      빌더 혜택
                    </span>
                    <span className="text-sm font-extrabold text-[#2f7d4e]">수수료 50% 페이백</span>
                  </div>
                  <p className="mt-2 text-sm font-extrabold text-wb-ink">
                    첫 프로젝트 완료 시 정산 수수료 절반 환급
                  </p>
                  <p className="mt-1 text-xs leading-5 text-wb-muted">
                    기본 수수료 10% 중 5%를 축하 보너스로 돌려드리고, 2주간 빌더 찾기 상단 추천을 지원해요.
                  </p>
                </div>

                <div className="grid gap-2.5 pt-2 sm:grid-cols-2">
                  <Link
                    href="/studio"
                    onClick={() => setModalOpen(false)}
                    className="wb-btn-primary w-full px-4 py-3 text-xs"
                  >
                    창업가 20% 할인 시작
                  </Link>
                  <Link
                    href="/builder-benefits"
                    onClick={() => setModalOpen(false)}
                    className="wb-btn-dark w-full px-4 py-3 text-xs"
                  >
                    빌더 혜택 보러가기
                  </Link>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

export function ChristmasSnowOverlay() {
  const [snowOn, setSnowOn] = useState(true);

  return (
    <>
      {snowOn && (
        <div
          aria-hidden="true"
          className="wb-snow-layer pointer-events-none fixed inset-0 z-40 overflow-hidden"
        >
          {SNOWFLAKES.map((flake) => (
            <span
              key={flake.id}
              className="wb-snowflake"
              style={{
                left: flake.left,
                fontSize: `${flake.size}px`,
                animationDuration: flake.duration,
                animationDelay: flake.delay,
                opacity: flake.opacity,
                ["--wb-snow-drift" as string]: flake.drift,
              }}
            >
              ❄
            </span>
          ))}
        </div>
      )}

      {/* Cute Floating Snow Toggle Pill (Bottom Right) */}
      <button
        type="button"
        onClick={() => setSnowOn((v) => !v)}
        aria-pressed={snowOn}
        title={snowOn ? "눈 내리기 끄기" : "눈 내리기 켜기"}
        className="wb-btn-pop fixed bottom-5 right-5 z-40 inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-white/90 px-3.5 py-2 text-[11px] font-bold text-wb-ink shadow-[0_8px_24px_rgba(39,45,40,0.14)] backdrop-blur-md hover:border-wb-coral/50"
      >
        <Snowflake
          size={13}
          className={snowOn ? "text-wb-coral wb-animate-float" : "text-wb-muted"}
          aria-hidden="true"
        />
        <span>{snowOn ? "눈 내리는 중" : "눈 켜기"}</span>
      </button>
    </>
  );
}
