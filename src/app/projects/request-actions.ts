"use server";

import { createClient } from "@/lib/supabase/server";

export async function requestApplication(formData: FormData) {
  const projectId = String(formData.get("project_id") ?? "");
  const freelancerId = String(formData.get("freelancer_id") ?? "");
  const message = String(formData.get("message") ?? "");
  const supabase = await createClient();
  const { error } = await supabase.rpc("request_application", {
    p_project_id: projectId,
    p_freelancer_id: freelancerId,
    p_message: message,
  });
  if (error) return { ok: false, error: "요청을 보내지 못했습니다. 모집 중인 내 프로젝트인지 확인해 주세요." };
  return { ok: true, error: null };
}
