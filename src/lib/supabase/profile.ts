import type { SupabaseClient } from "@supabase/supabase-js";
import type { UserRole } from "@/lib/constants";

export const PUBLIC_PROFILE_COLUMNS =
  "id, role, name, avatar_url, bio, company_name, business_field, website, category, skills, career_years, hourly_rate, portfolio_url";

export type Profile = {
  id: string;
  role: UserRole | null;
  name: string | null;
  avatar_url: string | null;
  bio: string | null;
  company_name: string | null;
  business_field: string | null;
  website: string | null;
  category: string | null;
  skills: string[] | null;
  career_years: number | null;
  hourly_rate: number | null;
  portfolio_url: string | null;
};

export function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function safeNext(value: string | null | undefined, fallback = "/") {
  if (!value) return fallback;
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  if (value.includes("\\") || value.includes("://")) return fallback;
  return value;
}

export async function pathAfterLogin(supabase: SupabaseClient, nextValue: string | null) {
  const next = safeNext(nextValue);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return next;

  const { data } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
  if (!data?.role && user.app_metadata?.role !== "admin") {
    return `/onboarding/role?next=${encodeURIComponent(next)}`;
  }
  return pathForRole(data?.role, next);
}

export function isHttpUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

export function blankToNull(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed ? trimmed : null;
}


/** Explicit return paths win; freelancers otherwise start with project discovery. */
export function pathForRole(role: string | null | undefined, next: string) {
  const path = safeNext(next);
  return role === "freelancer" && path === "/" ? "/projects" : path;
}

export function isApplicationReturnPath(path: string) {
  return /^\/projects\/[0-9a-f-]{36}\/apply$/.test(path);
}

/** A new freelancer may have zero years and a negotiable (zero) hourly rate. */
export function freelancerProfileMissing(profile: Partial<Profile>) {
  const missing: string[] = [];
  if (!profile.name?.trim()) missing.push("이름");
  if (!profile.category?.trim()) missing.push("활동 카테고리");
  if (!profile.skills?.length) missing.push("기술 스택");
  if (profile.career_years == null || !Number.isSafeInteger(profile.career_years) || profile.career_years < 0) missing.push("경력 연수");
  if (profile.hourly_rate == null || !Number.isSafeInteger(profile.hourly_rate) || profile.hourly_rate < 0) missing.push("시간당 금액");
  return missing;
}
