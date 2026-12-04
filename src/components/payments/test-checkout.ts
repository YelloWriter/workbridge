export type TestPaymentRequest = {
  method: "CARD";
  amount: { currency: "KRW"; value: number };
  orderId: string;
  orderName: string;
  successUrl: string;
  failUrl: string;
};

export type TossFactory = (clientKey: string) => {
  payment: (options: { customerKey: string }) => {
    requestPayment: (request: TestPaymentRequest) => Promise<void>;
  };
};

export async function requestTestCheckout({ clientKey, customerKey, request, loadSdk }: {
  clientKey: string;
  customerKey: string;
  request: TestPaymentRequest;
  loadSdk: () => Promise<TossFactory>;
}): Promise<string | null> {
  // payment() uses individual integration keys. Widget (gck) and secret keys cannot be used here.
  if (!clientKey.trim().startsWith("test_ck_")) {
    return "테스트 결제 설정을 확인해야 합니다. 담당자에게 문의해 주세요.";
  }
  try {
    const toss = await loadSdk();
    await toss(clientKey.trim()).payment({ customerKey }).requestPayment(request);
    return null;
  } catch (error) {
    const code = error && typeof error === "object" && "code" in error ? error.code : null;
    if (code === "USER_CANCEL" || code === "PAY_PROCESS_CANCELED") {
      return "결제를 취소했습니다. 다시 시도할 수 있습니다.";
    }
    // SDK errors may include credentials; never display or log the raw exception.
    return "테스트 결제창을 열지 못했습니다. 잠시 뒤 다시 시도하거나 담당자에게 문의해 주세요.";
  }
}
