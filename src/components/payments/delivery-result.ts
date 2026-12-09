import { createClient } from "@/lib/supabase/server";

/** 결과물 링크·메모. 칸이 아직 없으면 오류로 화면을 막지 않고 빈 값으로 본다. */
export async function loadDeliveryResult(projectId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("projects")
    .select("delivery_result_link, delivery_result_memo")
    .eq("id", projectId)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as { delivery_result_link?: string | null; delivery_result_memo?: string | null };
  const link = row.delivery_result_link?.trim() ?? "";
  const memo = row.delivery_result_memo?.trim() ?? "";
  if (!link && !memo) return null;
  return { link, memo };
}
