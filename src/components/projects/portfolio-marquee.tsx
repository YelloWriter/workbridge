"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Cpu, FileText, Globe, Palette, Pause, Play, Smartphone, Sparkles } from "lucide-react";
import { money, type Project } from "./model";

const FILTER_TABS = ["전체", "웹 개발", "앱 개발", "디자인", "데이터·AI", "기획"] as const;

function visualMeta(category: string) {
  if (category.includes("앱")) {
    return {
      gradient: "from-[#fff1ed] via-[#fde7df] to-[#f8d7cb]",
      accent: "text-wb-coral",
      pill: "bg-white/90 text-wb-coral",
      icon: Smartphone,
      kind: "app" as const,
    };
  }
  if (category.includes("디자인")) {
    return {
      gradient: "from-[#fef4ec] via-[#fde8d8] to-[#f7d8c4]",
      accent: "text-[#c45b47]",
      pill: "bg-white/90 text-[#c45b47]",
      icon: Palette,
      kind: "design" as const,
    };
  }
  if (category.includes("AI") || category.includes("데이터")) {
    return {
      gradient: "from-[#eff5f1] via-[#e2eee6] to-[#d4e5da]",
      accent: "text-wb-forest",
      pill: "bg-white/90 text-wb-forest",
      icon: Cpu,
      kind: "ai" as const,
    };
  }
  if (category.includes("기획")) {
    return {
      gradient: "from-[#fef9ec] via-[#fbf0d5] to-[#f5e3ba]",
      accent: "text-[#9c6f19]",
      pill: "bg-white/90 text-[#9c6f19]",
      icon: FileText,
      kind: "plan" as const,
    };
  }
  return {
    gradient: "from-[#f4f6f1] via-[#eaece2] to-[#e1e5d6]",
    accent: "text-wb-forest",
    pill: "bg-white/90 text-wb-forest",
    icon: Globe,
    kind: "web" as const,
  };
}

export function ProjectPortfolioMarquee({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState<(typeof FILTER_TABS)[number]>("전체");
  const [paused, setPaused] = useState(false);

  const filtered = useMemo(() => {
    if (category === "전체") return projects;
    return projects.filter((p) => p.category === category);
  }, [projects, category]);

  if (!projects.length) return null;

  const list = filtered.length > 0 ? filtered : projects;
  const half = Math.ceil(list.length / 2);
  const topRow = list.slice(0, half);
  const bottomRow = list.length > 3 ? list.slice(half) : list;

  // Duplicate for seamless infinite CSS marquee loop
  const topLoop = [...topRow, ...topRow];
  const bottomLoop = [...bottomRow, ...bottomRow];

  return (
    <section className="mt-14 space-y-6" aria-label="등록된 프로젝트 포트폴리오 쇼케이스">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#fff4f1] px-3 py-1 text-[11px] font-extrabold text-wb-coral">
            <Sparkles size={12} aria-hidden="true" />
            LIVE PORTFOLIO SHOWCASE
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-wb-ink sm:text-3xl">
            지금 WorkBridge에서 만들어지고 있는 프로젝트들
          </h2>
          <p className="mt-1.5 text-sm text-wb-muted">
            마우스를 올리면 슬라이드가 잠시 멈춰요. 마음에 드는 사례를 눌러 상세 구성을 바로 확인해 보세요.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          className="wb-btn-secondary px-4 py-2 text-xs"
        >
          {paused ? <Play size={12} aria-hidden="true" /> : <Pause size={12} aria-hidden="true" />}
          <span>{paused ? "슬라이드 다시 재생" : "슬라이드 잠시 멈춤"}</span>
        </button>
      </div>

      {/* Category Pill Tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => {
          const active = category === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setCategory(tab)}
              className={`wb-btn-pop rounded-full px-4 py-2 text-xs font-bold transition ${
                active
                  ? "bg-wb-forest text-white shadow-xs"
                  : "border border-wb-line bg-white text-wb-muted hover:border-wb-coral/50 hover:text-wb-ink"
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Dual-Row Imweb-style Infinite Gliding Marquee */}
      <div className="wb-marquee-wrap relative -mx-5 space-y-5 overflow-hidden py-2 sm:-mx-8">
        {/* Soft Left & Right Fade Masks */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-wb-ivory to-transparent sm:w-20"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-wb-ivory to-transparent sm:w-20"
        />

        {/* Row 1: Drifts Left */}
        <div className={`wb-marquee-row wb-marquee-left ${paused ? "is-paused" : ""}`}>
          {topLoop.map((project, idx) => (
            <PortfolioSlideCard key={`top-${project.id}-${idx}`} project={project} />
          ))}
        </div>

        {/* Row 2: Drifts Right */}
        <div className={`wb-marquee-row wb-marquee-right ${paused ? "is-paused" : ""}`}>
          {bottomLoop.map((project, idx) => (
            <PortfolioSlideCard key={`bot-${project.id}-${idx}`} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}

function PortfolioSlideCard({ project }: { project: Project }) {
  const meta = visualMeta(project.category);
  const Icon = meta.icon;
  const amount = project.project_type === "term" ? project.monthly_amount ?? 0 : project.budget;

  return (
    <Link
      href={`/projects/${project.id}`}
      className="group flex w-[300px] shrink-0 flex-col overflow-hidden rounded-[24px] border border-wb-line bg-white shadow-[0_6px_22px_rgba(44,50,44,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-wb-coral/60 hover:shadow-[0_18px_36px_rgba(226,99,82,0.14)] sm:w-[340px]"
    >
      {/* Visual Portfolio Thumbnail Mockup Header */}
      <div className={`relative h-36 overflow-hidden bg-gradient-to-br ${meta.gradient} p-4`}>
        <div className="flex items-center justify-between gap-2">
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-extrabold shadow-2xs ${meta.pill}`}>
            <Icon size={11} aria-hidden="true" />
            {project.category}
          </span>
          <span className="rounded-full bg-wb-forest/85 px-2.5 py-1 text-[10px] font-bold text-white">
            {money(amount)}
          </span>
        </div>

        {/* Miniature UI Preview Frame inside Thumbnail */}
        <div className="mt-3 rounded-xl border border-white/70 bg-white/85 p-3 shadow-xs backdrop-blur-xs transition-transform duration-300 group-hover:scale-[1.03]">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-wb-coral/80" />
            <span className="h-2 w-2 rounded-full bg-[#e6b95c]" />
            <span className="h-2 w-2 rounded-full bg-[#68a878]" />
            <span className="ml-auto h-2 w-16 rounded-full bg-wb-cream" />
          </div>
          <div className="mt-2.5 grid grid-cols-3 gap-1.5">
            <div className="col-span-2 h-8 rounded-lg bg-wb-cream/90" />
            <div className="h-8 rounded-lg bg-[#fff1ed]" />
          </div>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="line-clamp-2 text-sm font-extrabold leading-snug text-wb-ink transition-colors group-hover:text-wb-coral">
            {project.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-wb-muted">{project.description}</p>
        </div>

        {project.skills.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-1.5 border-t border-wb-line pt-3">
            {project.skills.slice(0, 3).map((skill) => (
              <span
                key={skill}
                className="rounded-full bg-wb-cream px-2.5 py-0.5 text-[10px] font-semibold text-wb-ink"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
