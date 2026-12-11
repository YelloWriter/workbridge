import "server-only";
import { CATEGORIES, SKILLS } from "@/lib/constants";
import {
  LAUNCH_PACKS,
  parseBlueprintDraft,
  prdDocSchema,
  userFlowStepSchema,
  wireframeCardSchema,
  aiReviewItemSchema,
  type BlueprintDraft,
  type LaunchPack,
  type PrdDoc,
  type UserFlowStep,
  type WireframeCard,
  type AiReviewItem,
  type PendingProposal,
  type StoredBlueprint,
  pendingProposalSchema,
} from "./blueprint-schema";

const MODEL = "gpt-5.6-luna";

const SYSTEM = [
  "너는 1인 창업가의 한 줄 아이디어를 빌더(디자이너·개발자)가 바로 착수할 수 있는 SSOT 기획서로 설계하는 AI 런칭 스튜디오다.",
  "모든 항목은 1~2문장으로 간결하고 명쾌한 한국어로 작성한다. title은 50자 이내로 쓴다.",
  "출력은 반드시 JSON 스키마를 따른다.",
  `category는 다음 중 하나만 선택한다: ${CATEGORIES.join(", ")}.`,
  `recommended_skills는 다음 목록에서 2~4개를 고른다: ${SKILLS.join(", ")}.`,
  "prd_doc: 개요, 문제와 해결, 타겟·시나리오, 성공 지표, 리스크, 사용자 역할(2~3개), 기기 환경, 빈칸 질문(field_gaps 2~3개)을 간결하게 작성한다.",
  "features: 4~5개 핵심 기능(req_code F-01~F-05, name, description, priority, scope, precondition, data_inputs, edge_cases, unit_price 10000~50000000 정수, basis, estimated_days 1~60 정수). 최소 2개 must 포함.",
  "user_flows: 4단계 화면 흐름(step_order 1~4, screen_name, user_action, system_response, edge_case, linked_feature_ids).",
  "wireframes: 핵심 화면 3개(id, screen_name, layout_type, header, blocks 3개, primary_cta, status: 'draft').",
  "ai_reviews: pm, ux, dev, qa, security 5대 관점 각 1개씩 총 5개(severity, title, issue, suggestion, target_section, status: 'pending').",
  "landing_draft: headline, subheadline, cta_label, sections 3개.",
].join("\n");

const PRD_SCHEMA_JSON = {
  type: "object",
  additionalProperties: false,
  properties: {
    overview: { type: "string" },
    problem_solution: { type: "string" },
    target_scenarios: { type: "string" },
    success_metrics: { type: "string" },
    risks: { type: "string" },
    user_roles: { type: "array", items: { type: "string" } },
    device_env: { type: "string" },
    field_gaps: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        properties: {
          id: { type: "string" },
          field: { type: "string" },
          question: { type: "string" },
          suggestion: { type: "string" },
        },
        required: ["id", "field", "question", "suggestion"],
      },
    },
  },
  required: [
    "overview",
    "problem_solution",
    "target_scenarios",
    "success_metrics",
    "risks",
    "user_roles",
    "device_env",
    "field_gaps",
  ],
} as const;

const USER_FLOWS_SCHEMA_JSON = {
  type: "array",
  items: {
    type: "object",
    additionalProperties: false,
    properties: {
      id: { type: "string" },
      step_order: { type: "integer" },
      screen_name: { type: "string" },
      user_action: { type: "string" },
      system_response: { type: "string" },
      edge_case: { type: "string" },
      linked_feature_ids: { type: "array", items: { type: "string" } },
    },
    required: [
      "id",
      "step_order",
      "screen_name",
      "user_action",
      "system_response",
      "edge_case",
      "linked_feature_ids",
    ],
  },
} as const;

const WIREFRAMES_SCHEMA_JSON = {
  type: "array",
  items: {
    type: "object",
    additionalProperties: false,
    properties: {
      id: { type: "string" },
      screen_name: { type: "string" },
      layout_type: { type: "string", enum: ["mobile", "web", "dashboard"] },
      header: { type: "string" },
      blocks: { type: "array", items: { type: "string" } },
      primary_cta: { type: "string" },
      status: { type: "string", enum: ["draft"] },
    },
    required: ["id", "screen_name", "layout_type", "header", "blocks", "primary_cta", "status"],
  },
} as const;

const AI_REVIEWS_SCHEMA_JSON = {
  type: "array",
  items: {
    type: "object",
    additionalProperties: false,
    properties: {
      id: { type: "string" },
      perspective: { type: "string", enum: ["pm", "ux", "dev", "qa", "security"] },
      severity: { type: "string", enum: ["high", "medium", "low"] },
      title: { type: "string" },
      issue: { type: "string" },
      suggestion: { type: "string" },
      target_section: { type: "string" },
      status: { type: "string", enum: ["pending"] },
    },
    required: [
      "id",
      "perspective",
      "severity",
      "title",
      "issue",
      "suggestion",
      "target_section",
      "status",
    ],
  },
} as const;

const RESPONSE_FORMAT = {
  type: "json_schema",
  json_schema: {
    name: "startup_blueprint_prd",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        title: { type: "string" },
        summary: { type: "string" },
        category: { type: "string" },
        recommended_skills: { type: "array", items: { type: "string" } },
        prd_doc: PRD_SCHEMA_JSON,
        landing_draft: {
          type: "object",
          additionalProperties: false,
          properties: {
            headline: { type: "string" },
            subheadline: { type: "string" },
            cta_label: { type: "string" },
            sections: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  title: { type: "string" },
                  body: { type: "string" },
                },
                required: ["title", "body"],
              },
            },
          },
          required: ["headline", "subheadline", "cta_label", "sections"],
        },
        features: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            properties: {
              id: { type: "string" },
              req_code: { type: "string" },
              name: { type: "string" },
              description: { type: "string" },
              priority: { type: "string", enum: ["must", "should", "later"] },
              scope: { type: "string" },
              precondition: { type: "string" },
              data_inputs: { type: "string" },
              edge_cases: { type: "string" },
              unit_price: { type: "integer" },
              basis: { type: "string" },
              estimated_days: { type: "integer" },
            },
            required: [
              "id",
              "req_code",
              "name",
              "description",
              "priority",
              "scope",
              "precondition",
              "data_inputs",
              "edge_cases",
              "unit_price",
              "basis",
              "estimated_days",
            ],
          },
        },
        user_flows: USER_FLOWS_SCHEMA_JSON,
        wireframes: WIREFRAMES_SCHEMA_JSON,
        ai_reviews: AI_REVIEWS_SCHEMA_JSON,
      },
      required: [
        "title",
        "summary",
        "category",
        "recommended_skills",
        "prd_doc",
        "landing_draft",
        "features",
        "user_flows",
        "wireframes",
        "ai_reviews",
      ],
    },
  },
} as const;

const ENRICH_FORMAT = {
  type: "json_schema",
  json_schema: {
    name: "blueprint_prd_enrichment",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        prd_doc: PRD_SCHEMA_JSON,
        user_flows: USER_FLOWS_SCHEMA_JSON,
        wireframes: WIREFRAMES_SCHEMA_JSON,
        ai_reviews: AI_REVIEWS_SCHEMA_JSON,
      },
      required: ["prd_doc", "user_flows", "wireframes", "ai_reviews"],
    },
  },
} as const;

export type BlueprintGenerateResult =
  | { ok: true; value: BlueprintDraft & { total_amount: number; estimated_days: number } }
  | { ok: false; reason: "not_ready" | "short" | "invalid" };

export async function generateStartupBlueprint(
  ideaPrompt: string,
  launchPack: LaunchPack,
  deviceHint = ""
): Promise<BlueprintGenerateResult> {
  const text = ideaPrompt.trim().slice(0, 500);
  if (text.length < 5) return { ok: false, reason: "short" };
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return { ok: false, reason: "not_ready" };

  const pack = LAUNCH_PACKS.find((p) => p.id === launchPack) ?? LAUNCH_PACKS[1];

  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        cache: "no-store",
        signal: AbortSignal.timeout(55_000),
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: MODEL,
          reasoning_effort: "low",
          max_completion_tokens: 6000,
          response_format: RESPONSE_FORMAT,
          messages: [
            { role: "system", content: SYSTEM },
            {
              role: "user",
              content: [
                `창업가 아이디어: ${text}`,
                `희망 런칭 팩: ${pack.label} (${pack.summary})`,
                ...(deviceHint ? [`희망 기기/환경: ${deviceHint}`] : []),
              ].join("\n"),
            },
          ],
        }),
      });
      if (response.status === 401 || response.status === 403) {
        return { ok: false, reason: "not_ready" };
      }
      if (!response.ok) continue;
      const body = (await response.json()) as {
        choices?: { message?: { content?: string | null } }[];
      };
      const content = body.choices?.[0]?.message?.content;
      if (typeof content !== "string" || !content.trim()) continue;
      const parsed = parseBlueprintDraft(JSON.parse(content));
      if (parsed.ok) return { ok: true, value: parsed.value };
    } catch {
      continue;
    }
  }
  return { ok: false, reason: "invalid" };
}

export type EnrichmentResult =
  | {
      ok: true;
      value: {
        prd_doc: PrdDoc;
        user_flows: UserFlowStep[];
        wireframes: WireframeCard[];
        ai_reviews: AiReviewItem[];
      };
    }
  | { ok: false; reason: "not_ready" | "invalid" };

export async function enrichExistingBlueprint(
  blueprint: StoredBlueprint
): Promise<EnrichmentResult> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return { ok: false, reason: "not_ready" };

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(50_000),
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        reasoning_effort: "low",
        max_completion_tokens: 10000,
        response_format: ENRICH_FORMAT,
        messages: [
          {
            role: "system",
            content:
              "기존 스타트업 기획안을 바탕으로 PRD(field_gaps 포함), 4~6단계 유저플로우, 3~4개 와이어프레임 스토리보드, 5대 관점(pm/ux/dev/qa/security) AI 기획 검토를 한국어 JSON으로 작성한다.",
          },
          {
            role: "user",
            content: [
              `제목: ${blueprint.title}`,
              `요약: ${blueprint.summary}`,
              `기능 목록:\n${blueprint.features.map((f) => `- [${f.priority}] ${f.name}: ${f.scope}`).join("\n")}`,
            ].join("\n\n"),
          },
        ],
      }),
    });
    if (response.status === 401 || response.status === 403) {
      return { ok: false, reason: "not_ready" };
    }
    if (!response.ok) return { ok: false, reason: "invalid" };
    const body = (await response.json()) as {
      choices?: { message?: { content?: string | null } }[];
    };
    const content = body.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) return { ok: false, reason: "invalid" };
    const raw = JSON.parse(content) as Record<string, unknown>;
    const prd = prdDocSchema.safeParse(raw.prd_doc);
    const flows = userFlowStepSchema.array().min(1).safeParse(raw.user_flows);
    const wfs = wireframeCardSchema.array().min(1).safeParse(raw.wireframes);
    const reviews = aiReviewItemSchema.array().min(1).safeParse(raw.ai_reviews);
    if (!prd.success || !flows.success || !wfs.success || !reviews.success) {
      return { ok: false, reason: "invalid" };
    }
    return {
      ok: true,
      value: {
        prd_doc: prd.data,
        user_flows: flows.data,
        wireframes: wfs.data,
        ai_reviews: reviews.data,
      },
    };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}

const COPILOT_PROPOSAL_FORMAT = {
  type: "json_schema",
  json_schema: {
    name: "copilot_proposal",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        target_type: {
          type: "string",
          enum: ["prd_note", "feature_add", "feature_priority", "wireframe_add"],
        },
        title: { type: "string" },
        rationale: { type: "string" },
        diff_preview: { type: "string" },
        prd_note: { type: ["string", "null"] },
        feature: {
          type: ["object", "null"],
          additionalProperties: false,
          properties: {
            id: { type: "string" },
            req_code: { type: "string" },
            name: { type: "string" },
            description: { type: "string" },
            priority: { type: "string", enum: ["must", "should", "later"] },
            scope: { type: "string" },
            precondition: { type: "string" },
            data_inputs: { type: "string" },
            edge_cases: { type: "string" },
            unit_price: { type: "integer" },
            basis: { type: "string" },
            estimated_days: { type: "integer" },
          },
          required: [
            "id",
            "req_code",
            "name",
            "description",
            "priority",
            "scope",
            "precondition",
            "data_inputs",
            "edge_cases",
            "unit_price",
            "basis",
            "estimated_days",
          ],
        },
        target_feature_id: { type: ["string", "null"] },
        new_priority: { type: ["string", "null"], enum: ["must", "should", "later", null] },
        wireframe: {
          type: ["object", "null"],
          additionalProperties: false,
          properties: {
            id: { type: "string" },
            screen_name: { type: "string" },
            layout_type: { type: "string", enum: ["mobile", "web", "dashboard"] },
            header: { type: "string" },
            blocks: { type: "array", items: { type: "string" } },
            primary_cta: { type: "string" },
            status: { type: "string", enum: ["draft"] },
          },
          required: ["id", "screen_name", "layout_type", "header", "blocks", "primary_cta", "status"],
        },
      },
      required: [
        "target_type",
        "title",
        "rationale",
        "diff_preview",
        "prd_note",
        "feature",
        "target_feature_id",
        "new_priority",
        "wireframe",
      ],
    },
  },
} as const;

export type CopilotProposalResult =
  | { ok: true; value: PendingProposal }
  | { ok: false; reason: "not_ready" | "invalid" };

export async function generateCopilotProposal(
  blueprint: StoredBlueprint,
  instruction: string
): Promise<CopilotProposalResult> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return { ok: false, reason: "not_ready" };

  const prompt = instruction.trim().slice(0, 400);
  const nextFeatureNum = blueprint.features.length + 1;
  const nextWfNum = (blueprint.wireframes?.length ?? 0) + 1;

  try {
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      cache: "no-store",
      signal: AbortSignal.timeout(35_000),
      headers: {
        Authorization: `Bearer ${key}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: MODEL,
        reasoning_effort: "low",
        max_completion_tokens: 2500,
        response_format: COPILOT_PROPOSAL_FORMAT,
        messages: [
          {
            role: "system",
            content: [
              "너는 WorkBridge AI PM 코파일럿이다. 창업가의 수정·추가 요청을 바로 덮어쓰지 않고, 승인 가능한 1개의 구조화 변경 제안(JSON)으로 만든다.",
              "요청이 정책·조건·제약 추가면 target_type='prd_note'와 prd_note를 채운다.",
              `새 기능 추가면 target_type='feature_add'와 feature(id='f${nextFeatureNum}', req_code='F-${String(nextFeatureNum).padStart(2, "0")}')를 채운다.`,
              "기존 기능의 우선순위 변경이면 target_type='feature_priority', target_feature_id(기존 id 중 하나), new_priority를 채운다.",
              `새 화면 추가면 target_type='wireframe_add'와 wireframe(id='wf${nextWfNum}', status='draft')를 채운다.`,
              "사용하지 않는 페이로드 필드는 null로 둔다. diff_preview에는 승인 시 무엇이 바뀌는지 1~2줄로 명확히 적는다.",
            ].join("\n"),
          },
          {
            role: "user",
            content: [
              `프로젝트: ${blueprint.title}`,
              `현재 기능 목록:\n${blueprint.features.map((f) => `- id=${f.id} (${f.req_code ?? f.id}, ${f.priority}): ${f.name}`).join("\n")}`,
              `창업가 요청: ${prompt}`,
            ].join("\n\n"),
          },
        ],
      }),
    });
    if (response.status === 401 || response.status === 403) {
      return { ok: false, reason: "not_ready" };
    }
    if (!response.ok) return { ok: false, reason: "invalid" };
    const body = (await response.json()) as {
      choices?: { message?: { content?: string | null } }[];
    };
    const content = body.choices?.[0]?.message?.content;
    if (typeof content !== "string" || !content.trim()) return { ok: false, reason: "invalid" };
    const raw = JSON.parse(content) as Record<string, unknown>;
    const candidate = {
      ...raw,
      id: `prop_${Date.now().toString(36)}`,
      prompt,
      status: "pending",
      created_at: new Date().toISOString(),
    };
    const parsed = pendingProposalSchema.safeParse(candidate);
    if (!parsed.success) return { ok: false, reason: "invalid" };
    return { ok: true, value: parsed.data };
  } catch {
    return { ok: false, reason: "invalid" };
  }
}
