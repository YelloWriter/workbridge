import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, ShieldCheck } from "lucide-react";
import { LAUNCH_PACKS } from "@/components/studio/blueprint-schema";

export const metadata: Metadata = {
  title: "요금표 · WorkBridge",
  description: "목적형 런칭 팩과 투명한 10% 정산 수수료, 에스크로 대금 보호 안내.",
};

export default function PricingPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:py-14 space-y-10">
      <header className="rounded-3xl border border-wb-line bg-wb-cream px-6 py-8 sm:px-10 sm:py-10">
        <p className="inline-flex rounded-full border border-wb-line bg-white px-3 py-1 text-xs font-semibold text-wb-coral">
          WorkBridge · 투명한 요금표
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-wb-ink sm:text-4xl">
          AI 기획서는 무료, 정산 수수료는 딱 10%.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-6 text-wb-muted sm:text-base">
          회원가입, AI 런칭 스튜디오 기획서 생성, 프로젝트 등록과 지원에는 별도 요금이 들지 않습니다. 계약이 완료되어 정산할 때만 10%의 플랫폼 수수료가 적용됩니다.
        </p>
      </header>

      {/* Launch Packs Grid */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-wb-ink">목적형 런칭 팩 구성</h2>
            <p className="mt-1 text-sm text-wb-muted">AI가 아이디어 규모에 맞춰 정확한 기능별 견적 근거를 자동 산정해 드려요.</p>
          </div>
          <Link
            href="/studio"
            className="inline-flex items-center gap-1.5 rounded-full bg-wb-coral px-5 py-2.5 text-xs font-semibold text-white hover:bg-wb-coral-hover"
          >
            내 아이디어 예상 견적 1분 만에 보기 <ArrowRight size={14} aria-hidden="true" />
          </Link>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {LAUNCH_PACKS.map((pack) => (
            <article key={pack.id} className="wb-card flex flex-col justify-between p-6">
              <div>
                <span className="inline-flex rounded-full bg-wb-cream px-2.5 py-0.5 text-[11px] font-semibold text-wb-coral">
                  {pack.badge}
                </span>
                <h3 className="mt-3 text-lg font-bold text-wb-ink">{pack.label}</h3>
                <p className="mt-2 text-xs leading-6 text-wb-muted">{pack.summary}</p>
              </div>
              <div className="mt-5 border-t border-wb-line pt-4 text-xs text-wb-ink">
                <p className="font-semibold">
                  {pack.defaultRelay ? "디자인(30%) → 개발(70%) 2-빌더 릴레이" : "1인 전문 빌더 집중 진행"}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>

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
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-semibold text-wb-ink border border-wb-line">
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
                <span>체크포인트 보드에서 진행 보고를 확인하고, AI 런칭 체크리스트를 점검한 뒤 완료 승인합니다.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-wb-coral" aria-hidden="true" />
                <span>작업 완료 후 작업 로그는 7일, 최종 작업물은 30일간 안전하게 백업할 수 있습니다.</span>
              </li>
            </ul>
          </div>
          <p className="mt-6 text-xs text-wb-muted">
            자세한 진행 순서는 <Link href="/help" className="font-semibold text-wb-coral underline">이용방법</Link>에서 확인하세요.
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
