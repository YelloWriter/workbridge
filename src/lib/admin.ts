import "server-only";
import { createClient as createService } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

const TEAM_EMAILS = [
  "tidlstidl@gmail.com",
  "kiybigs@gmail.com",
  "chongaaa19@gmail.com",
  "leehyering01@gmail.com",
  "naefficial@naver.com",
];

function allowedEmails() {
  const extra = process.env.ADMIN_EMAILS?.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean) ?? [];
  return new Set([...TEAM_EMAILS, ...extra]);
}

export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const email = user?.email?.toLowerCase() ?? "";
  return { user, allowed: Boolean(email) && allowedEmails().has(email) };
}

export function serviceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return createService(url, key, { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } });
}

export function seoulTime(value: string) {
  return new Date(value).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" });
}
