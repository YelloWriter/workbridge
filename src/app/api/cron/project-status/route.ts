import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { syncProjectStatuses } from "@/components/projects/sync";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false, error: "예약 호출이 아닙니다." }, { status: 401 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    return NextResponse.json({ ok: false, error: "서버 전용 창고 키가 없습니다." }, { status: 500 });
  }
  await syncProjectStatuses();
  const admin = createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const closed = await admin.rpc("close_due_projects");
  const approved = await admin.rpc("approve_due_deliveries");
  return NextResponse.json({
    ok: true,
    closed: closed.error ? null : closed.data ?? 0,
    approved: approved.error ? null : approved.data ?? 0,
  });
}
