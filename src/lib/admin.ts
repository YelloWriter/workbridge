import "server-only";
import { createClient as createService } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { user: null, allowed: false };
  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  const { data: withdrawn } = await supabase.rpc("profile_is_withdrawn");
  const marked = user.app_metadata?.role === "admin";
  return { user, allowed: (data?.role === "admin" || marked) && withdrawn !== true };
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
