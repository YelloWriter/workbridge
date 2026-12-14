import { NextResponse } from "next/server";
import { confirmPaymentAsClient } from "@/components/payments/confirm";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    orderId?: string;
    paymentKey?: string;
    amount?: number;
  } | null;
  if (typeof body?.orderId !== "string" || !body.orderId || typeof body.paymentKey !== "string" ||
      !body.paymentKey || typeof body.amount !== "number" || !Number.isSafeInteger(body.amount) || body.amount <= 0) {
    return NextResponse.json({ ok: false, error: "승인에 필요한 값이 없습니다." }, { status: 400 });
  }
  const result = await confirmPaymentAsClient(body.orderId, body.paymentKey, Number(body.amount));
  return NextResponse.json(result, { status: result.ok ? 200 : 400 });
}
