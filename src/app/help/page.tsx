import type { Metadata } from "next";
import Link from "next/link";
import { InteractiveJourneyDiagram } from "@/components/help/interactive-journey";

export const metadata: Metadata = {
  title: "이용방법 · WorkBridge",
  description: "창업가와 빌더가 AI 스튜디오부터 2-빌더 릴레이·체크포인트 보드·출시까지 즐겁게 협업하는 4단계 여정.",
};

export default function HelpPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14 space-y-10">
      <header className="rounded-3xl border border-wb-line bg-wb-cream px-6 py-8 sm:px-10 sm:py-10">
        <p className="inline-flex rounded-full border border-wb-line bg-white px-3.5 py-1 text-xs font-bold text-wb-coral">
          WorkBridge · 한눈에 보는 이용방법
        </p>
        <h1 className="mt-3.5 text-3xl font-extrabold tracking-tight text-wb-ink sm:text-4xl">
          아이디어가 첫 서비스가 되는 4단계,
          <br />
          그림으로 가볍게 살펴보세요.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-wb-muted sm:text-base">
          각 단계를 눌러보시면 창업가와 빌더가 어떻게 호흡을 맞추는지 한눈에 볼 수 있어요. 생각보다 훨씬 쉽고 재밌답니다!
        </p>
      </header>

      <InteractiveJourneyDiagram />

      <section className="wb-surface flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
        <div>
          <h2 className="text-lg font-bold text-wb-ink">더 궁금한 점이 있으신가요?</h2>
          <p className="mt-1 text-sm text-wb-muted">투명한 수수료 구조는 요금표에서, 개별 문의는 고객센터에서 바로 확인하실 수 있어요.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/pricing" className="rounded-full border border-wb-line bg-white px-4 py-2 text-xs font-semibold text-wb-ink hover:bg-wb-ivory">
            요금표 보기
          </Link>
          <Link href="/support" className="rounded-full bg-wb-forest px-5 py-2 text-xs font-semibold text-white hover:bg-[#1e231f]">
            고객센터 문의
          </Link>
        </div>
      </section>
    </main>
  );
}
