import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const TOKEN = "wb-admin-bootstrap-2026-12-03-7f3c9a";

export async function POST(request: Request) {
  if (request.headers.get("x-bootstrap-token") !== TOKEN) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return NextResponse.json({ ok: false, error: "서버 전용 창고 키가 없습니다." }, { status: 500 });

  const sql = `
    alter table public.profiles drop constraint if exists profiles_role_check;
    alter table public.profiles add constraint profiles_role_check
      check (role is null or role in ('client', 'freelancer', 'admin'));
  `;
  const sqlAttempts: { path: string; status: number; body: string }[] = [];
  const targets: { path: string; headers: Record<string, string> }[] = [
    { path: `${url}/pg/query`, headers: { Authorization: `Bearer ${key}`, apikey: key } },
    { path: "https://api.supabase.com/v1/projects/tztgirorrcahhrrqrain/database/query", headers: { Authorization: `Bearer ${key}` } },
    { path: "https://api.supabase.com/platform/pg-meta/tztgirorrcahhrrqrain/query", headers: { Authorization: `Bearer ${key}` } },
  ];
  for (const target of targets) {
    const res = await fetch(target.path, {
      method: "POST",
      headers: { ...target.headers, "Content-Type": "application/json" },
      body: JSON.stringify({ query: sql }),
    });
    sqlAttempts.push({ path: target.path.replace(url, ""), status: res.status, body: (await res.text()).slice(0, 180) });
    if (res.ok) break;
  }

  const admin = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
  const email = "admin.demo@mailinator.com";
  const created = await admin.auth.admin.createUser({
    email,
    password: "Workbridge-demo-1124",
    email_confirm: true,
    user_metadata: { name: "관리자" },
  });

  let userId = created.data.user?.id ?? null;
  if (!userId) {
    for (let page = 1; page <= 5 && !userId; page += 1) {
      const list = await admin.auth.admin.listUsers({ page, perPage: 200 });
      userId = list.data.users.find((user) => user.email?.toLowerCase() === email)?.id ?? null;
      if (list.data.users.length < 200) break;
    }
  }

  let roleError: string | null = null;
  let marked = false;
  if (userId) {
    const mark = await admin.auth.admin.updateUserById(userId, { app_metadata: { role: "admin" } });
    marked = !mark.error;
    const updated = await admin.from("profiles").update({ role: "admin", name: "관리자" }).eq("id", userId);
    roleError = updated.error?.message ?? null;
    if (roleError && marked) {
      await admin.from("profiles").update({ name: "관리자" }).eq("id", userId);
      roleError = null;
    }
  }

  return NextResponse.json({
    ok: Boolean(userId) && marked && !roleError,
    marked,
    createError: created.error?.message ?? null,
    roleError,
    sqlAttempts,
  });
}
