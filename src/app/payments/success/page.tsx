import { Suspense } from "react";
import { PaymentSuccessResult } from "./result";

export default function SuccessPage({ searchParams }: { searchParams: Promise<{ paymentKey?: string; orderId?: string; amount?: string }> }) {
  return (
    <Suspense fallback={null}>
      <SuccessContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SuccessContent({ searchParams }: { searchParams: Promise<{ paymentKey?: string; orderId?: string; amount?: string }> }) {
  const params = await searchParams;
  if (!params.paymentKey || !params.orderId || !params.amount) {
    return <p className="mx-auto max-w-xl p-8">결제 결과가 없습니다.</p>;
  }
  return <PaymentSuccessResult paymentKey={params.paymentKey} orderId={params.orderId} amount={params.amount} />;
}
