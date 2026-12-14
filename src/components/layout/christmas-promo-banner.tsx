import Link from "next/link";
import { Gift, Sparkles } from "lucide-react";

type BannerVariant = "founder" | "builder";

export function ChristmasPromoBanner({ variant = "founder" }: { variant?: BannerVariant }) {
  const isFounder = variant === "founder";

  return (
    <aside
      data-wb-reveal
      className={`relative overflow-hidden rounded-[28px] border p-6 sm:p-8 ${
        isFounder
          ? "border-[#2e3e33] bg-gradient-to-r from-[#1f2e24] via-[#27382c] to-[#342321] text-white shadow-[0_18px_42px_rgba(31,46,36,0.2)]"
          : "border-[#f3c4b9] bg-gradient-to-r from-[#fff4f0] via-[#fffaf4] to-[#fdf3df] text-wb-ink shadow-[0_12px_32px_rgba(226,99,82,0.1)]"
      }`}
    >
      {/* Subtle Decorative Fairy Lights & Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1.5 flex justify-around px-10 opacity-75"
      >
        {Array.from({ length: 10 }).map((_, idx) => (
          <span
            key={idx}
            className="wb-twinkle h-1.5 w-1.5 rounded-full"
            style={{
              backgroundColor: idx % 2 === 0 ? "#f6c967" : "#e26352",
              animationDelay: `${(idx % 4) * 0.45}s`,
            }}
          />
        ))}
      </div>
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full blur-3xl ${
          isFounder ? "bg-wb-coral/25" : "bg-wb-coral/15"
        }`}
      />

      <div className="relative flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4">
          <span
            className={`wb-animate-float inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl shadow-sm ${
              isFounder ? "bg-wb-coral text-white" : "bg-wb-forest text-[#f6c967]"
            }`}
          >
            {isFounder ? <Sparkles size={21} aria-hidden="true" /> : <Gift size={21} aria-hidden="true" />}
          </span>
          <div>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[10px] font-extrabold ${
                isFounder
                  ? "bg-white/15 text-[#f6c967]"
                  : "bg-wb-coral text-white"
              }`}
            >
              {isFounder ? "🎄 MERRY LAUNCH EVENT · 12월 한정" : "🎁 HOLIDAY BUILDER BONUS"}
            </span>
            <h3
              className={`mt-2 text-lg font-extrabold tracking-tight sm:text-xl ${
                isFounder ? "text-white" : "text-wb-ink"
              }`}
            >
              {isFounder
                ? "1인 창업가를 위한 첫 번째 브릿지, 첫 런칭 팩 20% 크리스마스 할인"
                : "올겨울 첫 프로젝트를 완료하면 정산 수수료 50%를 돌려드려요"}
            </h3>
            <p
              className={`mt-1 text-xs leading-5 sm:text-sm ${
                isFounder ? "text-white/80" : "text-wb-muted"
              }`}
            >
              {isFounder
                ? "AI 기획서 무료 생성부터 듀오 릴레이 발주까지, 올해가 가기 전에 내 아이디어를 진짜 서비스로 열어 보세요."
                : "착수 전 100% 에스크로 보호와 체크포인트 보드까지 무료로 쓰고, 첫 완료 축하 보너스와 상단 추천 배지를 받아가세요."}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap gap-2.5">
          {isFounder ? (
            <Link href="/studio" className="wb-btn-primary px-6 py-3 text-xs sm:text-sm">
              20% 할인 받고 시작하기
            </Link>
          ) : (
            <Link href="/builder-benefits" className="wb-btn-dark px-6 py-3 text-xs sm:text-sm">
              빌더 혜택 자세히 보기
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
