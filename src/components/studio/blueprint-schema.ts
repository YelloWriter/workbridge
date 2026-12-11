import { z } from "zod";
import { CATEGORIES, SKILLS } from "@/lib/constants";

export type LaunchPack = "custom" | "landing_1w" | "web_mvp_3w" | "app_launch_4w";
export type PackStage = "single" | "design" | "development";
export type FeaturePriority = "must" | "should" | "later";
export type WireframeStatus = "draft" | "confirmed" | "rejected";
export type ReviewPerspective = "pm" | "ux" | "dev" | "qa" | "security";
export type ReviewDecision = "pending" | "approved" | "discarded";
export type ProposalTargetType = "prd_note" | "feature_add" | "feature_priority" | "wireframe_add";
export type ProposalStatus = "pending" | "approved" | "rejected";
export type ActivityActor = "ai" | "founder" | "system";

export const LAUNCH_PACKS: {
  id: LaunchPack;
  label: string;
  badge: string;
  days: number;
  defaultRelay: boolean;
  summary: string;
}[] = [
  {
    id: "landing_1w",
    label: "1주 랜딩 팩",
    badge: "7일 · 수요검증",
    days: 7,
    defaultRelay: false,
    summary: "아이디어 반응부터 빠르게. 랜딩페이지 + 브랜딩을 7일 만에 열어요.",
  },
  {
    id: "web_mvp_3w",
    label: "3주 웹 MVP 팩",
    badge: "21일 · 2-빌더 릴레이",
    days: 21,
    defaultRelay: true,
    summary: "디자이너 → 개발자 릴레이로 핵심 기능 웹 서비스를 21일 안에 런칭해요.",
  },
  {
    id: "app_launch_4w",
    label: "4주 앱 런칭 팩",
    badge: "28일 · 2-빌더 릴레이",
    days: 28,
    defaultRelay: true,
    summary: "UI/UX 디자인부터 모바일 앱 출시까지 28일 안에 스토어에 올려요.",
  },
  {
    id: "custom",
    label: "맞춤 프로젝트",
    badge: "기간 자율",
    days: 14,
    defaultRelay: false,
    summary: "아이디어 규모에 맞춰 기능 범위와 일정을 자유롭게 조율해요.",
  },
];

export const LAUNCH_PACK_LABELS: Record<LaunchPack, string> = {
  custom: "맞춤 프로젝트",
  landing_1w: "1주 랜딩 팩",
  web_mvp_3w: "3주 웹 MVP 팩",
  app_launch_4w: "4주 앱 런칭 팩",
};

export const PACK_STAGE_LABELS: Record<PackStage, string> = {
  single: "단일 발주",
  design: "1단계 · 디자인 빌더",
  development: "2단계 · 개발 빌더",
};

export const PRIORITY_LABELS: Record<FeaturePriority, string> = {
  must: "Must (이번 출시 필수)",
  should: "Should (여유 시 추가)",
  later: "Later (다음 버전)",
};

export const PERSPECTIVE_LABELS: Record<ReviewPerspective, string> = {
  pm: "사업 · PM",
  ux: "UX · 디자인",
  dev: "개발 · 아키텍처",
  qa: "QA · 예외 처리",
  security: "보안 · 개인정보",
};

export const featureSchema = z.object({
  id: z.string().min(1).max(60),
  req_code: z.string().trim().max(40).optional(),
  name: z.string().trim().min(1).max(160),
  description: z.string().trim().min(1).max(800),
  priority: z.enum(["must", "should", "later"]),
  scope: z.string().trim().min(1).max(600),
  precondition: z.string().trim().max(600).optional(),
  data_inputs: z.string().trim().max(600).optional(),
  edge_cases: z.string().trim().max(600).optional(),
  unit_price: z.number().int().min(10000).max(500000000),
  basis: z.string().trim().min(1).max(600),
  estimated_days: z.number().int().min(1).max(180),
});

export const prdFieldGapSchema = z.object({
  id: z.string().min(1).max(60),
  field: z.string().trim().min(1).max(120),
  question: z.string().trim().min(1).max(600),
  suggestion: z.string().trim().min(1).max(600),
  resolved: z.boolean().optional(),
});

export const prdDocSchema = z.object({
  overview: z.string().trim().min(2).max(2500),
  problem_solution: z.string().trim().min(2).max(2500),
  target_scenarios: z.string().trim().min(2).max(2500),
  success_metrics: z.string().trim().min(2).max(1500),
  risks: z.string().trim().min(2).max(1500),
  user_roles: z.array(z.string().trim().min(1).max(100)).min(1).max(10),
  device_env: z.string().trim().min(1).max(300),
  field_gaps: z.array(prdFieldGapSchema).max(10).default([]),
  approved_notes: z.array(z.string().trim().min(1).max(800)).max(30).optional(),
});

export const userFlowStepSchema = z.object({
  id: z.string().min(1).max(60),
  step_order: z.number().int().min(1).max(30),
  screen_name: z.string().trim().min(1).max(160),
  user_action: z.string().trim().min(1).max(600),
  system_response: z.string().trim().min(1).max(600),
  edge_case: z.string().trim().min(1).max(600),
  linked_feature_ids: z.array(z.string().min(1).max(60)).max(10).default([]),
});

export const wireframeCardSchema = z.object({
  id: z.string().min(1).max(60),
  screen_name: z.string().trim().min(1).max(160),
  layout_type: z.enum(["mobile", "web", "dashboard"]),
  header: z.string().trim().min(1).max(300),
  blocks: z.array(z.string().trim().min(1).max(400)).min(1).max(8),
  primary_cta: z.string().trim().min(1).max(160),
  status: z.enum(["draft", "confirmed", "rejected"]).default("draft"),
});

export const aiReviewItemSchema = z.object({
  id: z.string().min(1).max(60),
  perspective: z.enum(["pm", "ux", "dev", "qa", "security"]),
  severity: z.enum(["high", "medium", "low"]),
  title: z.string().trim().min(1).max(200),
  issue: z.string().trim().min(1).max(800),
  suggestion: z.string().trim().min(1).max(800),
  target_section: z.string().trim().min(1).max(120),
  status: z.enum(["pending", "approved", "discarded"]).default("pending"),
});

export const landingDraftSchema = z.object({
  headline: z.string().trim().min(1).max(300),
  subheadline: z.string().trim().min(1).max(600),
  cta_label: z.string().trim().min(1).max(100),
  sections: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(160),
        body: z.string().trim().min(1).max(800),
      })
    )
    .min(1)
    .max(6),
});

export const blueprintPayloadSchema = z.object({
  title: z.string().trim().min(2).max(100),
  summary: z.string().trim().min(5).max(2000),
  category: z.string().trim().min(1).max(60),
  recommended_skills: z.array(z.string().trim().min(1).max(60)).min(1).max(10),
  landing_draft: landingDraftSchema,
  features: z.array(featureSchema).min(2).max(12),
  prd_doc: prdDocSchema.optional(),
  user_flows: z.array(userFlowStepSchema).max(15).optional(),
  wireframes: z.array(wireframeCardSchema).max(10).optional(),
  ai_reviews: z.array(aiReviewItemSchema).max(12).optional(),
});

export const pendingProposalSchema = z.object({
  id: z.string().min(1).max(60),
  prompt: z.string().trim().min(1).max(500),
  target_type: z.enum(["prd_note", "feature_add", "feature_priority", "wireframe_add"]),
  title: z.string().trim().min(1).max(160),
  rationale: z.string().trim().min(1).max(600),
  diff_preview: z.string().trim().min(1).max(800),
  prd_note: z.string().trim().max(800).nullable().optional(),
  feature: featureSchema.nullable().optional(),
  target_feature_id: z.string().trim().max(60).nullable().optional(),
  new_priority: z.enum(["must", "should", "later"]).nullable().optional(),
  wireframe: wireframeCardSchema.nullable().optional(),
  status: z.enum(["pending", "approved", "rejected"]).default("pending"),
  created_at: z.string(),
});

export const activityLogEntrySchema = z.object({
  id: z.string().min(1).max(60),
  decision_code: z.string().trim().max(20).optional(),
  actor: z.enum(["ai", "founder", "system"]),
  event_type: z.string().trim().min(1).max(60),
  summary: z.string().trim().min(1).max(400),
  created_at: z.string(),
});

export type BlueprintFeature = z.infer<typeof featureSchema>;
export type PrdFieldGap = z.infer<typeof prdFieldGapSchema>;
export type PrdDoc = z.infer<typeof prdDocSchema>;
export type UserFlowStep = z.infer<typeof userFlowStepSchema>;
export type WireframeCard = z.infer<typeof wireframeCardSchema>;
export type AiReviewItem = z.infer<typeof aiReviewItemSchema>;
export type PendingProposal = z.infer<typeof pendingProposalSchema>;
export type ActivityLogEntry = z.infer<typeof activityLogEntrySchema>;
export type LandingDraft = z.infer<typeof landingDraftSchema>;
export type BlueprintDraft = z.infer<typeof blueprintPayloadSchema>;

export type StoredBlueprint = {
  id: string;
  author_id: string;
  idea_prompt: string;
  launch_pack: LaunchPack;
  title: string;
  summary: string;
  category: string;
  recommended_skills: string[];
  landing_draft: LandingDraft;
  features: BlueprintFeature[];
  prd_doc?: PrdDoc | null;
  user_flows?: UserFlowStep[] | null;
  wireframes?: WireframeCard[] | null;
  ai_reviews?: AiReviewItem[] | null;
  pending_proposals?: PendingProposal[] | null;
  activity_logs?: ActivityLogEntry[] | null;
  total_amount: number;
  estimated_days: number;
  created_at: string;
};

export function summarizeBlueprint(features: BlueprintFeature[]) {
  const active = features.filter((f) => f.priority !== "later");
  const target = active.length > 0 ? active : features.slice(0, 1);
  const totalAmount = target.reduce((sum, f) => sum + Math.round(f.unit_price), 0);
  const totalDays = Math.min(
    365,
    Math.max(1, target.reduce((sum, f) => sum + Math.round(f.estimated_days), 0))
  );
  return { totalAmount: Math.max(10000, totalAmount), totalDays };
}

export function normalizeCategory(raw: string): string {
  const hit = CATEGORIES.find((c) => c === raw || raw.includes(c));
  return hit ?? "웹 개발";
}

export function normalizeSkills(raw: string[]): string[] {
  const allowed = new Set<string>(SKILLS);
  const matched = raw.filter((s) => allowed.has(s));
  return matched.length > 0 ? matched.slice(0, 6) : ["React", "TypeScript", "Figma"];
}

export function parseBlueprintDraft(raw: unknown):
  | { ok: true; value: BlueprintDraft & { total_amount: number; estimated_days: number } }
  | { ok: false } {
  const parsed = blueprintPayloadSchema.safeParse(raw);
  if (!parsed.success) return { ok: false };
  const value = parsed.data;
  const hasMust = value.features.some((f) => f.priority === "must");
  const features = (hasMust
    ? value.features
    : value.features.map((f, idx) => (idx === 0 ? { ...f, priority: "must" as const } : f))
  ).map((f, idx) => ({
    ...f,
    req_code: f.req_code?.trim() || `F-${String(idx + 1).padStart(2, "0")}`,
  }));
  const { totalAmount, totalDays } = summarizeBlueprint(features);
  return {
    ok: true,
    value: {
      ...value,
      category: normalizeCategory(value.category),
      recommended_skills: normalizeSkills(value.recommended_skills),
      features,
      total_amount: totalAmount,
      estimated_days: totalDays,
    },
  };
}

export function formatBlueprintForProject(blueprint: StoredBlueprint): string {
  const lines: string[] = [
    blueprint.summary,
    "",
    `[런칭 팩] ${LAUNCH_PACK_LABELS[blueprint.launch_pack]} · 예상 개발 기간 약 ${blueprint.estimated_days}일`,
  ];
  if (blueprint.prd_doc && blueprint.prd_doc.problem_solution) {
    lines.push("", "[문제와 해결]", blueprint.prd_doc.problem_solution);
    if (blueprint.prd_doc.device_env) {
      lines.push(`[기기 환경] ${blueprint.prd_doc.device_env}`);
    }
  }
  lines.push("", "[핵심 기능 및 우선순위]");
  for (const f of blueprint.features) {
    const code = f.req_code ? `${f.req_code} ` : "";
    lines.push(
      `- [${f.priority.toUpperCase()}] ${code}${f.name} (${f.unit_price.toLocaleString("ko-KR")}원 · 약 ${f.estimated_days}일): ${f.scope}`
    );
    if (f.edge_cases) {
      lines.push(`  · 예외 처리: ${f.edge_cases}`);
    }
  }
  return lines.join("\n").slice(0, 4900);
}

export function formatBlueprintMarkdown(blueprint: StoredBlueprint): string {
  const lines: string[] = [
    `# ${blueprint.title}`,
    "",
    `> WorkBridge AI 런칭 스튜디오 SSOT 기획서 · ${LAUNCH_PACK_LABELS[blueprint.launch_pack]} · 예상 견적 ${blueprint.total_amount.toLocaleString("ko-KR")}원 · 예상 기간 약 ${blueprint.estimated_days}일`,
    "",
    "## 1. PRD (제품 요구사항 정의)",
    blueprint.summary,
  ];

  const prd = blueprint.prd_doc;
  if (prd && prd.overview) {
    lines.push(
      "",
      `### 제품 개요\n${prd.overview}`,
      "",
      `### 문제와 해결 방안\n${prd.problem_solution}`,
      "",
      `### 타겟 및 핵심 시나리오\n${prd.target_scenarios}`,
      "",
      `### 성공 지표\n${prd.success_metrics}`,
      "",
      `### 리스크 및 대응\n${prd.risks}`,
      "",
      `- **사용자 역할**: ${prd.user_roles.join(", ")}`,
      `- **대상 기기/환경**: ${prd.device_env}`
    );
    if (prd.approved_notes && prd.approved_notes.length > 0) {
      lines.push("", "### 승인된 AI 보완 결정 사항");
      for (const note of prd.approved_notes) lines.push(`- ${note}`);
    }
  }

  lines.push("", "## 2. 기능명세서 (R-/F- 체계 & 견적 근거)");
  for (const f of blueprint.features) {
    const code = f.req_code ? `${f.req_code} ` : "";
    lines.push(
      "",
      `### [${f.priority.toUpperCase()}] ${code}${f.name}`,
      `- 설명: ${f.description}`,
      `- 개발 범위: ${f.scope}`,
      ...(f.precondition ? [`- 선행 조건: ${f.precondition}`] : []),
      ...(f.data_inputs ? [`- 데이터/입력: ${f.data_inputs}`] : []),
      ...(f.edge_cases ? [`- 예외 처리: ${f.edge_cases}`] : []),
      `- 예상 견적: ${f.unit_price.toLocaleString("ko-KR")}원 (약 ${f.estimated_days}일) — ${f.basis}`
    );
  }

  const flows = blueprint.user_flows ?? [];
  if (flows.length > 0) {
    lines.push("", "## 3. 유저플로우 (화면 이동 흐름)");
    for (const step of flows) {
      lines.push(
        `${step.step_order}. **${step.screen_name}** — 사용자 행동: ${step.user_action} → 시스템 응답: ${step.system_response} (예외: ${step.edge_case})`
      );
    }
  }

  const wfs = blueprint.wireframes ?? [];
  if (wfs.length > 0) {
    lines.push("", "## 4. 와이어프레임 스토리보드");
    for (const wf of wfs) {
      const st = wf.status === "confirmed" ? "확정됨" : wf.status === "rejected" ? "수정 필요" : "초안";
      lines.push(
        "",
        `### ${wf.screen_name} (${wf.layout_type} · ${st})`,
        `- 상단 헤더: ${wf.header}`,
        `- 구성 블록: ${wf.blocks.join(" / ")}`,
        `- 핵심 CTA: ${wf.primary_cta}`
      );
    }
  }

  const logs = blueprint.activity_logs ?? [];
  if (logs.length > 0) {
    lines.push("", "## 5. 결정 및 변경 이력 (Decision Log)");
    for (const log of logs.slice(0, 20)) {
      const code = log.decision_code ? `[${log.decision_code}] ` : "";
      lines.push(`- ${code}(${log.actor.toUpperCase()}) ${log.summary}`);
    }
  }

  return lines.join("\n");
}
