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
  type StoredBlueprint,
} from "./blueprint-schema";

const MODEL = "gpt-5.6-luna";

const SYSTEM = [
  "너는 1인 창업가와 소규모 사업자의 한 줄 아이디어를 빌더(디자이너·개발자)가 바로 착수할 수 있는 SSOT 기획서로 설계하는 AI 런칭 스튜디오다.",
  "창업가는 개발 용어를 잘 모른다. 쉽고 명쾌한 한국어로 작성하되, 개발자와 디자이너가 되묻지 않도록 조건과 예외를 명확히 적는다.",
  "출력은 반드시 JSON 스키마를 따른다.",
  `category는 다음 중 하나만 선택한다: ${CATEGORIES.join(", ")}.`,
  `recommended_skills는 다음 목록에서 2~5개를 고른다: ${SKILLS.join(", ")}.`,
  "prd_doc: 개요(overview), 문제와 해결(problem_solution), 타겟 및 시나리오(target_scenarios), 성공 지표(success_metrics), 리스크(risks), 사용자 역할(user_roles 2~4개), 기기 환경(device_env), 그리고 창업가가 아직 결정하지 않아 누락되기 쉬운 빈칸 질문(field_gaps 2~4개)을 작성한다.",
  "features: 4~6개의 핵심 기능으로 나누며, req_code(F-01, F-02...), name, description, priority(must/should/later), scope, precondition(선행 조건), data_inputs(입력·저장 데이터), edge_cases(예외 처리), unit_price(원 단위 정수 10000~50000000), basis(산정 근거), estimated_days(1~60 정수)를 작성한다. 최소 2개 이상의 must 기능을 포함한다.",
  "user_flows: 4~6단계의 화면 이동 흐름(step_order 1부터 순차, screen_name, user_action, system_response, edge_case, linked_feature_ids)을 작성한다.",
  "wireframes: 핵심 화면 3~4개의 와이어프레임 스토리보드 카드(id, screen_name, layout_type: mobile/web/dashboard, header, blocks 3~5개, primary_cta, status: 'draft')를 작성한다.",
  "ai_reviews: pm, ux, dev, qa, security 5대 관점에서 각각 1개씩 총 5개의 기획 검토 항목(severity, title, issue, suggestion, target_section, status: 'pending')을 작성한다.",
  "landing_draft: 시장 수요 검증용 랜딩페이지 초안(headline, subheadline, cta_label, sections 3개)을 작성한다.",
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
          max_completion_tokens: 12000,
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
