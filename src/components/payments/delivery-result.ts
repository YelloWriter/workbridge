import { createClient } from "@/lib/supabase/server";

/**
 * 결과물 링크·메모. delivery_results 는 그 계약의 의뢰인과 프리랜서만 읽는다.
 * 표가 아직 없으면 오류로 화면을 막지 않고 빈 값으로 본다.
 */
export async function loadDeliveryResult(contractId: string) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("delivery_results")
    .select("result_link, result_memo")
    .eq("contract_id", contractId)
    .is("deleted_at", null)
    .maybeSingle();
  if (error || !data) return null;
  const row = data as { result_link?: string | null; result_memo?: string | null };
  const link = row.result_link?.trim() ?? "";
  const memo = row.result_memo?.trim() ?? "";
  if (!/^https?:\/\/\S+$/i.test(link) && !memo) return null;
  return { link: /^https?:\/\/\S+$/i.test(link) ? link : "", memo };
}
