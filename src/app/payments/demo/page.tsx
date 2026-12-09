import Link from "next/link";

export default function PaymentDemoPage() {
  return (
    <main className="mx-auto w-full max-w-2xl px-4 py-12">
      <h1 className="text-2xl font-semibold">결제부터 리뷰까지</h1>
      <p className="mt-3 text-sm leading-7 text-slate-600">
        서명이 끝난 계약이 있어야 이 순서가 이어집니다. 테스트 결제는 토스 문서의 테스트 카드를 쓰고, 카드 번호는 이 화면에 적지 않습니다. 이 환경에는 결제 비밀 키가 없어 카드 승인까지 대신 누르지 않았습니다.
      </p>
      <ol className="mt-6 list-decimal space-y-3 pl-5 text-sm leading-6">
        <li><Link className="underline" href="/contracts">내 계약</Link>에서 양쪽 서명이 끝난 계약을 엽니다.</li>
        <li>결제 화면에서 금액을 확인합니다. 브라우저가 보낸 금액은 쓰지 않고, 계약에 적힌 금액만 승인합니다.</li>
        <li>결제가 보관되면 프리랜서가 작업 완료 보고를 누릅니다.</li>
        <li>의뢰인이 완료 승인을 누르면 정산 금액이 확정됩니다. 실제 계좌 송금은 하지 않습니다.</li>
        <li>양쪽이 <Link className="underline" href="/reviews">이용후기</Link>에 보이는 리뷰를 한 번씩 씁니다.</li>
      </ol>
    </main>
  );
}
