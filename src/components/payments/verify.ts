type Payment = { orderId: string; paymentKey: string; amount: number };

export function matchesApproval(value: unknown, expected: Payment) {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return row.status === "DONE" && row.orderId === expected.orderId &&
    row.paymentKey === expected.paymentKey && row.totalAmount === expected.amount &&
    Number.isSafeInteger(expected.amount) && expected.amount > 0 && row.currency === "KRW";
}

export async function verifyTestPayment(expected: Payment, secret: string, lookupOnly: boolean) {
  if (!secret.startsWith("test_") || !expected.paymentKey || !expected.orderId ||
      !Number.isSafeInteger(expected.amount) || expected.amount <= 0) return false;
  const base = "https://api.tosspayments.com/v1/payments/";
  const headers = { Authorization: `Basic ${Buffer.from(secret + ":").toString("base64")}`, "Content-Type": "application/json" };
  const options = { headers, cache: "no-store" as const, redirect: "error" as const, signal: AbortSignal.timeout(14000) };
  try {
    if (!lookupOnly) {
      const response = await fetch(base + "confirm", { ...options, method: "POST", body: JSON.stringify(expected) });
      const data = await response.json();
      if (response.ok) return matchesApproval(data, expected);
      if (data?.code !== "ALREADY_PROCESSED_PAYMENT") return false;
    }
    // A notification can trigger a lookup, never an approval.
    const result = await fetch(base + "orders/" + encodeURIComponent(expected.orderId), options);
    return result.ok && matchesApproval(await result.json(), expected);
  } catch {
    return false;
  }
}
