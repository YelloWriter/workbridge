"use client";

import { useRef, useState } from "react";
import { requestTestCheckout, type TossFactory } from "./test-checkout";

declare global {
  interface Window {
    TossPayments?: TossFactory;
  }
}

let sdkLoading: Promise<TossFactory> | null = null;

function loadToss(): Promise<TossFactory> {
  if (window.TossPayments) return Promise.resolve(window.TossPayments);
  if (sdkLoading) return sdkLoading;
  sdkLoading = new Promise<TossFactory>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://js.tosspayments.com/v2/standard";
    const fail = () => {
      script.remove();
      reject(new Error("결제창을 불러오지 못했습니다."));
    };
    script.onload = () => window.TossPayments ? resolve(window.TossPayments) : fail();
    script.onerror = fail;
    document.head.appendChild(script);
  }).catch((error) => {
    sdkLoading = null;
    throw error;
  });
  return sdkLoading;
}

export function PayButton({
  clientKey,
  customerKey,
  orderId,
  amount,
  orderName,
}: {
  clientKey: string;
  customerKey: string;
  orderId: string;
  amount: number;
  orderName: string;
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const opening = useRef(false);

  async function openCheckout() {
    if (opening.current) return;
    opening.current = true;
    setPending(true);
    setMessage(null);
    try {
      setMessage(await requestTestCheckout({
        clientKey,
        customerKey,
        loadSdk: loadToss,
        request: {
          method: "CARD",
          amount: { currency: "KRW", value: amount },
          orderId,
          orderName,
          successUrl: `${window.location.origin}/payments/success`,
          failUrl: `${window.location.origin}/payments/fail`,
        },
      }));
    } finally {
      opening.current = false;
      setPending(false);
    }
  }

  return (
    <div>
      <button type="button" disabled={pending} onClick={() => void openCheckout()} className="rounded-md bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60">
        {pending ? "결제창 여는 중…" : "테스트 결제하기"}
      </button>
      {message && <p role="alert" className="mt-3 text-sm text-red-700">{message}</p>}
    </div>
  );
}
