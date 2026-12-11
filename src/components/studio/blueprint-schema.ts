import { z } from "zod";
import { CATEGORIES, SKILLS } from "@/lib/constants";

export type LaunchPack = "custom" | "landing_1w" | "web_mvp_3w" | "app_launch_4w";
export type PackStage = "single" | "design" | "development";
export type FeaturePriority = "must" | "should" | "later";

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

export const featureSchema = z.object({
  id: z.string().min(1).max(40),
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(400),
  priority: z.enum(["must", "should", "later"]),
  scope: z.string().trim().min(1).max(200),
  unit_price: z.number().int().min(10000).max(500000000),
  basis: z.string().trim().min(1).max(300),
  estimated_days: z.number().int().min(1).max(180),
});

export const landingDraftSchema = z.object({
  headline: z.string().trim().min(2).max(120),
  subheadline: z.string().trim().min(5).max(300),
  cta_label: z.string().trim().min(2).max(40),
  sections: z
    .array(
      z.object({
        title: z.string().trim().min(2).max(80),
        body: z.string().trim().min(5).max(400),
      })
    )
    .min(2)
    .max(5),
});

export const blueprintPayloadSchema = z.object({
  title: z.string().trim().min(2).max(100),
  summary: z.string().trim().min(10).max(2000),
  category: z.string().trim().min(1).max(40),
  recommended_skills: z.array(z.string().trim().min(1).max(40)).min(1).max(8),
  landing_draft: landingDraftSchema,
  features: z.array(featureSchema).min(3).max(12),
});

export type BlueprintFeature = z.infer<typeof featureSchema>;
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
  const features = hasMust
    ? value.features
    : value.features.map((f, idx) => (idx === 0 ? { ...f, priority: "must" as const } : f));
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
    "",
    "[핵심 기능 및 우선순위]",
  ];
  for (const f of blueprint.features) {
    lines.push(
      `- [${f.priority.toUpperCase()}] ${f.name} (${f.unit_price.toLocaleString("ko-KR")}원 · 약 ${f.estimated_days}일): ${f.scope}`
    );
  }
  return lines.join("\n").slice(0, 4900);
}
