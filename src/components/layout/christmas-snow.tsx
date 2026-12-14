"use client";

import Link from "next/link";
import { useState } from "react";
import { Snowflake, Sparkles, X } from "lucide-react";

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
  if (!visible) return null;

  return (
    <div className="relative z-40 overflow-hidden bg-gradient-to-r from-[#1f2922] via-[#27362b] to-[#1f2922] text-white">
      {/* Subtle twinkling fairy lights along top edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 flex justify-around px-6 opacity-80"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <span
            key={i}
            className="wb-twinkle h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: i % 3 === 0 ? "#f6c967" : i % 3 === 1 ? "#f18a77" : "#ffffff",
              animationDelay: `${(i % 4) * 0.45}s`,
            }}
          />
        ))}
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-center gap-3 px-10 py-2 text-center text-[11px] font-semibold sm:text-xs">
        <span className="inline-flex items-center gap-1 rounded-full bg-wb-coral px-2 py-0.5 text-[10px] font-extrabold text-white">
          <Sparkles size={10} aria-hidden="true" />
          HOLIDAY
        </span>
        <Link href="/studio" className="transition hover:text-[#f6c967] hover:underline">
          Merry WorkBridge 🎄 1인 창업가 첫 런칭 팩 <strong>20% 크리스마스 할인</strong> 진행 중
        </Link>
        <button
          type="button"
          onClick={() => setVisible(false)}
          aria-label="크리스마스 안내 닫기"
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-white/60 transition hover:bg-white/10 hover:text-white"
        >
          <X size={13} />
        </button>
      </div>
    </div>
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
