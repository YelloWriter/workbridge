"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { ROLES, type UserRole } from "@/lib/constants";
import { createClient } from "@/lib/supabase/server";
import { safeNext, pathForRole } from "@/lib/supabase/profile";

export type RoleState = { message: string } | null;

export async function completeRole(_state: RoleState, formData: FormData): Promise<RoleState> {
  const role = String(formData.get("role") ?? "");
  const next = safeNext(String(formData.get("next") ?? ""));
  const allowed = ROLES.some((item) => item.value === role);
  if (!allowed) return { message: "의뢰인 또는 프리랜서를 선택해 주세요." };

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(`/onboarding/role?next=${encodeURIComponent(next)}`)}`);

  try {
    const { data, error } = await supabase
      .from("profiles")
      .update({ role: role as UserRole })
      .eq("id", user.id)
      .select("role")
      .abortSignal(AbortSignal.timeout(12_000))
      .maybeSingle();
    if (error) return { message: "역할을 저장하지 못했습니다. 잠시 뒤 다시 선택해 주세요." };
    // PostgREST can report success with zero updated rows. Do not redirect into an onboarding loop.
    if (data?.role !== role) return { message: "회원 프로필을 확인할 수 없습니다. 다시 로그인해도 같다면 고객센터에 문의해 주세요." };
  } catch {
    return { message: "연결이 지연되어 역할을 저장하지 못했습니다. 다시 선택해 주세요." };
  }
  revalidatePath("/", "layout");
  redirect(pathForRole(role, next));
}
