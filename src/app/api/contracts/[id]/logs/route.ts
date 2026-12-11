import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  if (!UUID_RE.test(id)) {
    return NextResponse.json({ error: "올바른 계약 ID가 아닙니다." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "로그인이 필요합니다." }, { status: 401 });
  }

  const { data: contract } = await supabase
    .from("contracts")
    .select("id, project_id, client_id, freelancer_id, agreed_amount, status, start_date, end_date")
    .eq("id", id)
    .is("deleted_at", null)
    .maybeSingle();

  if (!contract || (contract.client_id !== user.id && contract.freelancer_id !== user.id)) {
    return NextResponse.json({ error: "접근 권한이 없습니다." }, { status: 403 });
  }

  const [{ data: project }, { data: reports }, { data: checklists }] = await Promise.all([
    supabase
      .from("projects")
      .select("title, status, completed_at, updated_at")
      .eq("id", contract.project_id)
      .maybeSingle(),
    supabase
      .from("contract_reports")
      .select("id, title, summary, decision_prompt, status, client_feedback, confirmed_at, created_at")
      .eq("contract_id", contract.id)
      .is("deleted_at", null)
      .order("created_at", { ascending: true }),
    supabase
      .from("contract_checklists")
      .select("label, category, freelancer_checked_at, client_checked_at")
      .eq("contract_id", contract.id)
      .order("sort_order", { ascending: true }),
  ]);

  if (project && ["completed", "cancelled"].includes(project.status)) {
    const endedAt = new Date(project.completed_at ?? project.updated_at ?? Date.now()).getTime();
    if (Date.now() - endedAt > SEVEN_DAYS_MS) {
      return NextResponse.json(
        { error: "작업 로그 다운로드 기한(완료 후 7일)이 만료되었습니다." },
        { status: 410 }
      );
    }
  }

  const url = new URL(request.url);
  const format = url.searchParams.get("format") === "json" ? "json" : "md";

  if (format === "json") {
    const payload = {
      exported_at: new Date().toISOString(),
      project_title: project?.title ?? "",
      contract,
      reports: reports ?? [],
      checklists: checklists ?? [],
    };
    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Disposition": `attachment; filename="workbridge-logs-${contract.id.slice(0, 8)}.json"`,
      },
    });
  }

  const lines = [
    `# WorkBridge 체크포인트 작업 로그`,
    `- 프로젝트: ${project?.title ?? ""}`,
    `- 계약 ID: ${contract.id}`,
    `- 합의 금액: ${Number(contract.agreed_amount).toLocaleString("ko-KR")}원`,
    `- 기간: ${contract.start_date ?? "-"} ~ ${contract.end_date ?? "-"}`,
    `- 내보내기 시각: ${new Date().toISOString()}`,
    "",
    "## 1. 진행 보고 및 창업가 확인 이력",
    ...(reports ?? []).flatMap((r, idx) => [
      `### ${idx + 1}. ${r.title} (${r.status})`,
      `- 작성 시각: ${r.created_at}`,
      `- 요약: ${r.summary}`,
      r.decision_prompt ? `- 확인 요청: ${r.decision_prompt}` : "",
      r.client_feedback ? `- 창업가 피드백: ${r.client_feedback}` : "",
      r.confirmed_at ? `- 방향 확정 시각: ${r.confirmed_at}` : "",
      "",
    ]),
    "## 2. 출시 체크리스트",
    ...(checklists ?? []).map(
      (c) =>
        `- [${c.client_checked_at ? "x" : " "}] ${c.label} (빌더: ${c.freelancer_checked_at ? "완료" : "대기"} / 창업가: ${c.client_checked_at ? "확인" : "대기"})`
    ),
  ].filter((line) => line !== "");

  return new NextResponse(lines.join("\n"), {
    status: 200,
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      "Content-Disposition": `attachment; filename="workbridge-logs-${contract.id.slice(0, 8)}.md"`,
    },
  });
}
