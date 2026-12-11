import "server-only";
import { CATEGORIES, SKILLS } from "@/lib/constants";
import {
  LAUNCH_PACKS,
  parseBlueprintDraft,
  type BlueprintDraft,
  type LaunchPack,
} from "./blueprint-schema";

const MODEL = "gpt-5.6-luna";

const SYSTEM = [
  "너는 1인 창업가와 소규모 사업자의 한 줄 아이디어를 구체적인 스타트업 런칭 기획안으로 설계하는 AI 런칭 스튜디오다.",
  "창업가는 개발 용어를 잘 모른다. 쉽고 명쾌한 한국어로 작성한다.",
  "출력은 반드시 JSON 스키마를 따른다.",
  `category는 다음 중 하나만 선택한다: ${CATEGORIES.join(", ")}.`,
  `recommended_skills는 다음 목록에서 2~5개를 고른다: ${SKILLS.join(", ")}.`,
  "landing_draft는 시장 수요 검증용 랜딩페이지 초안(headline, subheadline, cta_label, sections 3~4개)을 작성한다.",
  "features는 4~7개의 핵심 기능으로 나누며, 각 기능은 id(f1, f2...), name, description, priority(must/should/later), scope(구체적 개발 범위), unit_price(원 단위 정수 10000~50000000), basis(산정 근거 1~2문장), estimated_days(1~60 정수)를 가진다.",
  "최소 2개 이상의 must 기능을 포함해 첫 MVP 범위를 현실적으로 제안한다.",
].join("\n");

const RESPONSE_FORMAT = {
  type: "json_schema",
  json_schema: {
    name: "startup_blueprint",
    strict: true,
    schema: {
      type: "object",
      additionalProperties: false,
      properties: {
        title: { type: "string" },
        summary: { type: "string" },
        category: { type: "string" },
        recommended_skills: { type: "array", items: { type: "string" } },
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
              name: { type: "string" },
              description: { type: "string" },
              priority: { type: "string", enum: ["must", "should", "later"] },
              scope: { type: "string" },
              unit_price: { type: "integer" },
              basis: { type: "string" },
              estimated_days: { type: "integer" },
            },
            required: [
              "id",
              "name",
              "description",
              "priority",
              "scope",
              "unit_price",
              "basis",
              "estimated_days",
            ],
          },
        },
      },
      required: ["title", "summary", "category", "recommended_skills", "landing_draft", "features"],
    },
  },
} as const;

export type BlueprintGenerateResult =
  | { ok: true; value: BlueprintDraft & { total_amount: number; estimated_days: number } }
  | { ok: false; reason: "not_ready" | "short" | "invalid" };

export async function generateStartupBlueprint(
  ideaPrompt: string,
  launchPack: LaunchPack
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
        signal: AbortSignal.timeout(45_000),
        headers: {
          Authorization: `Bearer ${key}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: MODEL,
          reasoning_effort: "low",
          max_completion_tokens: 8000,
          response_format: RESPONSE_FORMAT,
          messages: [
            { role: "system", content: SYSTEM },
            {
              role: "user",
              content: `창업가 아이디어: ${text}\n희망 런칭 팩: ${pack.label} (${pack.summary})`,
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
