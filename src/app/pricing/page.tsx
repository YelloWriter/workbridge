import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { PricingTierCards } from "@/components/pricing/pricing-cards";

export const metadata: Metadata = {
  title: "요금표 · WorkBridge",
  description: "개인용 1인 창업가 런칭 팩과 비즈니스 팀 플랜, 투명한 10% 정산 수수료 안내.",
};

export default function PricingPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14 space-y-12">
      <header className="text-center">
        <p className="inline-flex rounded-full border border-wb-line bg-wb-cream px-3.5 py-1 text-xs font-bold text-wb-coral">
          WorkBridge · 투명한 요금표
        </p>
        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-wb-ink sm:text-4xl">
          AI 기획서는 0원, 정산 수수료는 딱 10%.
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-wb-muted sm:text-base">
          회원가입과 AI 기획서 작성, 프로젝트 등록은 무료예요. 내 상황에 맞는 플랜을 골라 가볍게 시작해 보세요.
        </p>
      </header>

      <PricingTierCards />

      {/* Settlement Example + Escrow Protection */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="wb-card p-6 sm:p-8">
          <h2 className="text-lg font-bold text-wb-ink">정산 예시 (수수료 10%)</h2>
          <p className="mt-1.5 text-sm text-wb-muted">
            계약 금액이 100만 원이면 플랫폼 수수료는 10만 원이고, 완료 승인 시 빌더에게 90만 원이 정산됩니다.
          </p>
          <dl className="mt-6 space-y-3 text-sm">
            <Row label="합의 계약 금액" value="1,000,000원" />
            <Row label="플랫폼 수수료 (10%)" value="- 100,000원" />
            <Row label="빌더 확정 정산 금액" value="900,000원" bold />
          </dl>
        </div>

        <div className="wb-surface flex flex-col justify-between p-6 sm:p-8">
          <div>
            <div className="inline-flex items-center gap-1.5 rounded-full border border-wb-line bg-white px-3 py-1 text-xs font-semibold text-wb-ink">
              <ShieldCheck size={14} className="text-wb-coral" aria-hidden="true" />
              에스크로 안전 보호 &amp; 체크포인트 정산
            </div>
            <h2 className="mt-4 text-lg font-bold text-wb-ink">결과물을 확인한 뒤에만 정산됩니다</h2>
            <ul className="mt-4 space-y-2.5 text-sm text-wb-muted">
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-wb-coral" aria-hidden="true" />
                <span>결제 대금은 작업이 끝날 때까지 에스크로에 안전하게 보관됩니다.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-wb-coral" aria-hidden="true" />
                <span>체크포인트 보드에서 진행 보고를 확인하고, 출시 체크리스트를 점검한 뒤 완료 승인합니다.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-wb-coral" aria-hidden="true" />
                <span>작업 완료 후 작업 로그는 7일, 최종 작업물은 30일간 언제든 백업할 수 있습니다.</span>
              </li>
            </ul>
          </div>
          <p className="mt-6 text-xs text-wb-muted">
            자세한 진행 순서는 <Link href="/help" className="font-semibold text-wb-coral underline">이용방법</Link>에서 그림으로 확인해 보세요.
          </p>
        </div>
      </section>
    </main>
  );
}

function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-wb-line pb-3">
      <dt className="text-wb-muted">{label}</dt>
      <dd className={bold ? "text-base font-bold text-wb-coral" : "font-semibold text-wb-ink"}>{value}</dd>
    </div>
  );
}
