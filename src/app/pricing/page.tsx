import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "요금표 · WorkBridge" };

export default function PricingPage() {
  return (
    <main className="wb-page py-14">
      <p className="text-sm font-medium text-wb-accent">요금표</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-wb-ink">플랫폼 수수료는 10%입니다</h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-wb-muted">
        프로젝트에 적는 예산과는 다른 금액입니다. 예산은 의뢰인이 일을 올릴 때 적는 예상 금액이고, 수수료는
        계약이 끝난 뒤 정산할 때 계약 금액에서 빼는 비율입니다.
      </p>
      <div className="mt-8 max-w-2xl rounded-2xl border border-wb-line p-6">
        <h2 className="text-lg font-semibold text-wb-ink">정산 예시</h2>
        <p className="mt-2 text-sm leading-6 text-wb-muted">계약 금액이 100만 원이면 수수료는 10만 원이고, 프리랜서에게 확정되는 금액은 90만 원입니다.</p>
        <dl className="mt-5 space-y-3 text-sm">
          <Row label="계약 금액" value="1,000,000원" />
          <Row label="수수료 10%" value="100,000원" />
          <Row label="정산 금액" value="900,000원" />
        </dl>
      </div>
      <ul className="mt-8 max-w-2xl list-disc space-y-2 pl-5 text-sm leading-6 text-wb-muted">
        <li>가입, 프로젝트 등록, 지원에는 따로 받는 요금이 없습니다.</li>
        <li>결제는 일이 끝날 때까지 보관했다가, 완료 승인 뒤에 정산 금액만 확정합니다.</li>
        <li>실제 송금 연동은 이번 수업 범위 밖이고, 화면에는 수수료를 뺀 금액이 남습니다.</li>
      </ul>
      <p className="mt-8 text-sm text-wb-muted">
        쓰는 순서는 <Link className="underline" href="/help">이용방법</Link>에서 볼 수 있습니다.
      </p>
    </main>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-4 border-b border-wb-line pb-3">
      <dt className="text-wb-muted">{label}</dt>
      <dd className="font-medium text-wb-ink">{value}</dd>
    </div>
  );
}
