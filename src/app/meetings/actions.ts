"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type MeetingState = { message?: string; ok?: boolean };

export async function saveMeeting(_state: MeetingState, formData: FormData): Promise<MeetingState> {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login?next=/meetings");

  const applicationId = String(formData.get("application_id") ?? "");
  const status = String(formData.get("status") ?? "");
  const note = String(formData.get("note") ?? "").trim();
  const meetAt = String(formData.get("meet_at") ?? "").trim();
  if (!uuidPattern.test(applicationId)) return { message: "수락된 지원을 선택해 주세요." };
  if (!["scheduled", "discussing", "failed"].includes(status)) return { message: "상태를 선택해 주세요." };
  if (note.length > 500) return { message: "메모는 500자 이하로 적어 주세요." };

  const { data: application } = await supabase
    .from("applications")
    .select("id, project_id, freelancer_id, status")
    .eq("id", applicationId)
    .eq("status", "accepted")
    .is("deleted_at", null)
    .maybeSingle();
  if (!application) return { message: "수락된 지원만 미팅을 적을 수 있습니다." };

  const { data: project } = await supabase
    .from("projects")
    .select("client_id")
    .eq("id", application.project_id)
    .maybeSingle();
  const clientId = project?.client_id;
  if (!clientId || (user.id !== clientId && user.id !== application.freelancer_id)) {
    return { message: "이 지원의 의뢰인이나 프리랜서만 적을 수 있습니다." };
  }

  const payload = {
    application_id: application.id,
    project_id: application.project_id,
    client_id: clientId,
    freelancer_id: application.freelancer_id,
    status,
    note: note || null,
    meet_at: meetAt ? new Date(meetAt).toISOString() : null,
  };
  const { error } = await supabase.from("meetings").insert(payload);
  if (error) return { message: "미팅을 저장하지 못했습니다. 0404 SQL을 실행했는지 확인해 주세요." };
  revalidatePath("/meetings");
  return { ok: true, message: "미팅을 저장했습니다." };
}
