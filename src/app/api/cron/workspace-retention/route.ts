import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const DAY_MS = 24 * 60 * 60 * 1000;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  const auth = request.headers.get("authorization") ?? "";
  if (!secret || auth !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!url || !serviceKey) {
    return NextResponse.json({ error: "Supabase service role not configured" }, { status: 500 });
  }

  const admin = createClient(url, serviceKey, { auth: { persistSession: false } });
  const now = Date.now();
  let purgedReportMedia = 0;
  let purgedDeliverables = 0;
  let remindersSent = 0;

  const { data: endedProjects } = await admin
    .from("projects")
    .select("id, status, completed_at, created_at")
    .in("status", ["completed", "cancelled"])
    .is("deleted_at", null);

  for (const project of endedProjects ?? []) {
    const endedAt = new Date(project.completed_at ?? project.created_at ?? now).getTime();
    const ageDays = (now - endedAt) / DAY_MS;

    const { data: contracts } = await admin
      .from("contracts")
      .select("id, client_id, freelancer_id")
      .eq("project_id", project.id)
      .is("deleted_at", null);

    for (const contract of contracts ?? []) {
      // D-2 (5일 경과) 로그 만료 사전 알림 / D-3 (27일 경과) 작업물 만료 사전 알림
      if ((ageDays >= 5 && ageDays < 7) || (ageDays >= 27 && ageDays < 30)) {
        const tag = ageDays < 7 ? "log-d2" : "deliverable-d3";
        for (const uid of [contract.client_id, contract.freelancer_id]) {
          await admin.rpc("create_notification", {
            p_user_id: uid,
            p_type: "retention_expiring",
            p_title: "백업 기한이 곧 끝나가요",
            p_body:
              tag === "log-d2"
                ? "작업 로그 보관 기한(7일)이 곧 만료돼요. 체크포인트 보드에서 지금 백업해 주세요."
                : "최종 작업물 보관 기한(30일)이 곧 만료돼요. 체크포인트 보드에서 지금 다운로드해 주세요.",
            p_link: `/contracts/${contract.id}/workspace`,
            p_event_key: `retention:${tag}:${contract.id}:${uid}`,
          });
          remindersSent += 1;
        }
      }

      // 7일 초과: 보고 첨부 이미지 삭제
      if (ageDays >= 7) {
        const { data: reports } = await admin
          .from("contract_reports")
          .select("id, attachment_paths")
          .eq("contract_id", contract.id)
          .is("media_expired_at", null)
          .is("deleted_at", null);

        for (const report of reports ?? []) {
          const paths = (report.attachment_paths ?? []) as string[];
          if (paths.length > 0) {
            await admin.storage.from("work-reports").remove(paths);
          }
          await admin
            .from("contract_reports")
            .update({ attachment_paths: [], media_expired_at: new Date().toISOString() })
            .eq("id", report.id);
          purgedReportMedia += paths.length;
        }
      }

      // 30일 초과: 최종 작업물 파일 삭제
      if (ageDays >= 30) {
        const { data: files } = await admin
          .from("contract_deliverables")
          .select("id, storage_path")
          .eq("contract_id", contract.id)
          .is("expired_at", null)
          .is("deleted_at", null);

        for (const file of files ?? []) {
          if (file.storage_path) {
            await admin.storage.from("work-deliverables").remove([file.storage_path]);
          }
          await admin
            .from("contract_deliverables")
            .update({ expired_at: new Date().toISOString() })
            .eq("id", file.id);
          purgedDeliverables += 1;
        }
      }
    }
  }

  return NextResponse.json({
    ok: true,
    purgedReportMedia,
    purgedDeliverables,
    remindersSent,
  });
}
