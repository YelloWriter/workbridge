"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import { CATEGORIES, SKILLS } from "@/lib/constants";
import { AiEstimateButton } from "@/components/ai/estimate-button";
import { DraftEstimate } from "@/components/ai/draft-estimate";
import { LAUNCH_PACKS, type LaunchPack } from "@/components/studio/blueprint-schema";
import { LEVELS, LOCATIONS, projectTypeLabels, type FormState, type ProjectType } from "./model";
import { buttonClass, inputClass, PreviewNotice, subButtonClass } from "./ui";

export type ProjectFormValues = {
  title: string;
  description: string;
  category: string;
  skills: string[];
  budget: string;
  startDate: string;
  endDate: string;
  projectType: ProjectType;
  clientLocation: string;
  termRole: string;
  termLevel: string;
  careerMin: string;
  careerMax: string;
  monthlyAmount: string;
  workLocation: string;
  launchPack?: LaunchPack;
  blueprintId?: string;
  relayMode?: "single" | "relay";
};

const STEPS = ["기본 정보", "모집 조건", "기술 스택"] as const;

const RECOMMENDED_SKILLS_BY_CATEGORY: Record<string, string[]> = {
  "웹 개발": ["TypeScript", "React", "Next.js", "Node.js", "SQL"],
  "앱 개발": ["TypeScript", "React", "Kotlin", "Swift", "Figma"],
  "디자인": ["Figma", "HTML/CSS"],
  "데이터·AI": ["Python", "SQL", "TypeScript"],
  "기획": ["Figma", "SQL"],
};

function formatCommaDigits(raw: string): string {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return "";
  return Number(digits).toLocaleString("ko-KR");
}

/**
 * 프로젝트 등록(3단계)·수정(한 화면) 폼.
 * 등록: ① 제목·설명·카테고리 → ② 모집 시작일·마감일·예산 → ③ 기술 스택
 * 수정: 세 묶음을 한 화면에 모두 보여 줌. 지원자가 있으면 예산·마감일은 잠김.
 */
export function ProjectForm({
  mode, action, initial, lockBudgetAndEnd = false, today, preview = false, cancelHref,
}: {
  mode: "create" | "edit";
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  initial?: ProjectFormValues;
  lockBudgetAndEnd?: boolean;
  today: string;
  preview?: boolean;
  cancelHref: string;
}) {
  const [state, formAction, pending] = useActionState(action, {} as FormState);
  const [step, setStep] = useState(0);
  const [budget, setBudget] = useState(initial?.budget ? initial.budget.replace(/[^\d]/g, "") : "");
  const [monthlyAmount, setMonthlyAmount] = useState(initial?.monthlyAmount ? initial.monthlyAmount.replace(/[^\d]/g, "") : "");
  const [category, setCategory] = useState(initial?.category ?? "");
  const [selectedSkills, setSelectedSkills] = useState<string[]>(initial?.skills ?? []);
  const [startDate, setStartDate] = useState(initial?.startDate ?? today);
  // 외주·기간제 (이슈 #58). 고른 유형에 따라 2단계에 보이는 칸이 바뀐다.
  const [projectType, setProjectType] = useState<ProjectType>(initial?.projectType ?? "outsourcing");
  const [launchPack, setLaunchPack] = useState<LaunchPack>(initial?.launchPack ?? "custom");
  const [relayMode, setRelayMode] = useState<"single" | "relay">(
    initial?.relayMode ?? (initial?.launchPack === "web_mvp_3w" || initial?.launchPack === "app_launch_4w" ? "relay" : "single")
  );
  const formRef = useRef<HTMLFormElement>(null);
  const stepped = mode === "create";
  const visible = (index: number) => !stepped || step === index;

  function stepIsValid(index: number) {
    const fields = formRef.current?.querySelectorAll<HTMLInputElement>(`[data-step="${index}"] input, [data-step="${index}"] select, [data-step="${index}"] textarea`);
    return Array.from(fields ?? []).every((field) => field.reportValidity());
  }
  function goNext() {
    if (stepIsValid(step)) setStep((s) => Math.min(s + 1, STEPS.length - 1));
  }

  const budgetNumber = Number(budget.replace(/,/g, ""));

  return (
    <form
      ref={formRef}
      action={formAction}
      onKeyDown={(event) => {
        // 등록 단계 중에 Enter 를 누르면 저장하지 않고 다음 단계로 간다.
        if (stepped && event.key === "Enter" && (event.target as HTMLElement).tagName === "INPUT" && step < STEPS.length - 1) {
          event.preventDefault();
          goNext();
        }
      }}
      className="space-y-6 rounded-2xl border border-slate-200 p-5 sm:p-8"
    >
      {preview && <PreviewNotice />}

      {stepped && (
        <ol aria-label="등록 단계" className="flex flex-wrap gap-2 text-sm">
          {STEPS.map((name, i) => (
            <li key={name} aria-current={i === step ? "step" : undefined}
              className={`rounded-full px-4 py-1.5 ${i === step ? "bg-teal-800 font-semibold text-white" : i < step ? "bg-teal-50 text-teal-800" : "bg-slate-100 text-slate-500"}`}>
              {i + 1}. {name}
            </li>
          ))}
        </ol>
      )}

      <div data-step="0" hidden={!visible(0)} className="space-y-6">
        {initial?.blueprintId && <input type="hidden" name="blueprint_id" value={initial.blueprintId} />}
        {mode === "create" && (
          <fieldset className="rounded-xl border border-teal-200 bg-teal-50/40 p-4">
            <legend className="px-1 text-sm font-semibold text-teal-900">런칭 팩 및 협업 방식</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {LAUNCH_PACKS.map((p) => (
                <label key={p.id} className={`cursor-pointer rounded-lg border px-3 py-2 text-xs ${launchPack === p.id ? "border-teal-800 bg-white font-semibold text-teal-900" : "border-slate-200 bg-white/70 text-slate-700"}`}>
                  <input
                    type="radio"
                    name="launch_pack"
                    value={p.id}
                    checked={launchPack === p.id}
                    onChange={() => {
                      setLaunchPack(p.id);
                      setRelayMode(p.defaultRelay ? "relay" : "single");
                    }}
                    className="sr-only"
                  />
                  <span>{p.label}</span>
                  <span className="ml-2 text-slate-500">({p.badge})</span>
                </label>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-700">
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="radio" name="relay_mode" value="relay" checked={relayMode === "relay"} onChange={() => setRelayMode("relay")} />
                <span><strong>듀오 릴레이</strong> (1단계 디자인 30% → 창업가 확정 → 2단계 개발 70%)</span>
              </label>
              <label className="inline-flex items-center gap-1.5 cursor-pointer">
                <input type="radio" name="relay_mode" value="single" checked={relayMode === "single"} onChange={() => setRelayMode("single")} />
                <span>단일 빌더 프로젝트</span>
              </label>
            </div>
          </fieldset>
        )}
        <label className="block text-sm font-semibold">제목
          <input name="title" required minLength={2} maxLength={100} defaultValue={initial?.title} className={inputClass}
            placeholder="예: 쇼핑몰 상품 목록 화면 제작" />
        </label>
        <label className="block text-sm font-semibold">프로젝트 설명
          <textarea name="description" required minLength={10} maxLength={5000} rows={9} defaultValue={initial?.description} className={inputClass}
            placeholder="무엇을 만들고 싶은지, 원하는 결과물과 참고 자료를 적어 주세요." />
          <span className="text-xs font-normal text-slate-500">10~5,000자</span>
        </label>
        <fieldset>
          <legend className="text-sm font-semibold">프로젝트 유형</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(projectTypeLabels) as ProjectType[]).map((t) => (
              <label key={t} className="cursor-pointer">
                <input type="radio" name="project_type" value={t} checked={projectType === t} onChange={() => setProjectType(t)} className="peer sr-only" />
                <span className="inline-flex rounded-full border border-slate-300 px-4 py-2 text-sm peer-checked:border-teal-800 peer-checked:bg-teal-800 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-teal-600">
                  {projectTypeLabels[t]}
                </span>
              </label>
            ))}
          </div>
          <p className="mt-2 text-xs text-slate-500">
            {projectType === "term" ? "기간제: 정해진 기간 동안 역할을 맡아 일하는 방식이에요. 월 금액과 근무 위치를 적어요." : "외주: 결과물을 정해 맡기는 방식이에요."}
          </p>
        </fieldset>
        <label className="block text-sm font-semibold">카테고리
          <select name="category" required value={category} onChange={(e) => setCategory(e.target.value)} className={inputClass}>
            <option value="" disabled>선택해 주세요</option>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
      </div>

      <div data-step="1" hidden={!visible(1)} className="space-y-6">
        <div className="grid gap-6 sm:grid-cols-2">
          <label className="block text-sm font-semibold">모집 시작일
            <input type="date" name="start_date" required value={startDate} onChange={(e) => setStartDate(e.target.value)}
              min={mode === "create" ? today : undefined} className={inputClass} />
            <span className="text-xs font-normal text-slate-500">오늘이면 바로 모집 중, 앞 날짜면 모집 예정</span>
          </label>
          <label className="block text-sm font-semibold">모집 마감일
            <input type="date" name="end_date" required defaultValue={initial?.endDate} readOnly={lockBudgetAndEnd}
              min={mode === "create" ? (startDate || today) : undefined} className={`${inputClass} ${lockBudgetAndEnd ? "bg-slate-50" : ""}`} />
            <span className="text-xs font-normal text-slate-500">마감일 밤 11시 59분까지 지원할 수 있어요</span>
          </label>
        </div>
        <div>
          <label className="block text-sm font-semibold" htmlFor="budget">예산 (원)</label>
          <div className="mt-2 flex flex-wrap items-center gap-3">
            <input type="hidden" name="budget" value={budget} />
            <input
              id="budget"
              type="text"
              required
              inputMode="numeric"
              value={formatCommaDigits(budget)}
              onChange={(e) => setBudget(e.target.value.replace(/[^\d]/g, "").slice(0, 12))}
              readOnly={lockBudgetAndEnd}
              placeholder="예: 3,800,000"
              className={`w-full max-w-xs rounded-lg border border-slate-300 bg-background p-3 tabular-nums focus:outline-2 focus:outline-teal-600 ${lockBudgetAndEnd ? "bg-slate-50" : ""}`}
            />
            {/* AI 단가 분석. 수정 화면은 견적 화면으로 이동하고, 등록 화면은 1단계 설명으로 바로 분석해 예산에 반영한다(#99). */}
            {mode === "create" ? (
              <div data-slot="ai-estimate-button" className="contents">
                <DraftEstimate
                  getDescription={() => formRef.current?.querySelector<HTMLTextAreaElement>('textarea[name="description"]')?.value ?? ""}
                  onApply={(total) => setBudget(String(total))}
                />
              </div>
            ) : (
              <div data-slot="ai-estimate-button">
                <AiEstimateButton />
              </div>
            )}
          </div>
          <p className="mt-3 text-sm leading-6 text-teal-900">
            예산이 막막하면 AI 단가 분석을 써 보세요. 프로젝트 설명을 10자 이상 적으면 분석합니다.
          </p>
          <p className="mt-2 text-xs text-slate-500">
            {Number.isFinite(budgetNumber) && budget !== "" ? (budgetNumber > 0 ? `${budgetNumber.toLocaleString("ko-KR")}원` : "0원이면 '예산 협의'로 보여요") : "금액을 숫자로 입력해 주세요"}
          </p>
        </div>
        {lockBudgetAndEnd && (
          <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">지원자가 있어서 예산과 모집 마감일은 바꿀 수 없어요.</p>
        )}
        {projectType === "outsourcing" ? (
          <label className="block text-sm font-semibold">클라이언트 위치 <span className="font-normal text-slate-500">(선택)</span>
            <select name="client_location" defaultValue={initial?.clientLocation ?? ""} className={inputClass}>
              <option value="">정하지 않음</option>
              {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
        ) : (
          <div className="grid gap-6 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold">역할
              <input name="term_role" required maxLength={40} defaultValue={initial?.termRole} placeholder="예: 프론트엔드 개발자" className={inputClass} />
            </label>
            <label className="block text-sm font-semibold">레벨
              <select name="term_level" required defaultValue={initial?.termLevel ?? ""} className={inputClass}>
                <option value="" disabled>선택해 주세요</option>
                {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </label>
            <div className="text-sm font-semibold">경력 범위 (년) <span className="font-normal text-slate-500">(선택)</span>
              <div className="mt-2 flex items-center gap-2">
                <input type="number" name="career_min" min={0} max={50} step={1} defaultValue={initial?.careerMin} aria-label="최소 경력" placeholder="최소" className={inputClass} />
                <span aria-hidden>~</span>
                <input type="number" name="career_max" min={0} max={50} step={1} defaultValue={initial?.careerMax} aria-label="최대 경력" placeholder="최대" className={inputClass} />
              </div>
            </div>
            <label className="block text-sm font-semibold">월 금액 (원)
              <input type="hidden" name="monthly_amount" value={monthlyAmount} />
              <input
                type="text"
                required
                inputMode="numeric"
                value={formatCommaDigits(monthlyAmount)}
                onChange={(e) => setMonthlyAmount(e.target.value.replace(/[^\d]/g, "").slice(0, 12))}
                placeholder="예: 4,500,000"
                className={`${inputClass} tabular-nums`}
              />
            </label>
            <label className="block text-sm font-semibold">근무 위치
              <select name="work_location" required defaultValue={initial?.workLocation ?? ""} className={inputClass}>
                <option value="" disabled>선택해 주세요</option>
                {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
              </select>
            </label>
          </div>
        )}
      </div>

      <fieldset data-step="2" hidden={!visible(2)} className="space-y-4">
        <legend className="text-sm font-semibold">필요한 기술 스택 <span className="font-normal text-slate-500">(최대 10개)</span></legend>

        {/* Recommended Tech Stack Bar */}
        {(() => {
          const recommended = RECOMMENDED_SKILLS_BY_CATEGORY[category] ?? ["TypeScript", "React", "Next.js", "Figma"];
          const applyRecommended = () => {
            setSelectedSkills((prev) => {
              const merged = [...recommended, ...prev.filter((s) => !recommended.includes(s))];
              return merged.slice(0, 10);
            });
          };
          const toggleSkill = (skill: string) => {
            setSelectedSkills((prev) => {
              if (prev.includes(skill)) return prev.filter((s) => s !== skill);
              if (prev.length >= 10) return prev;
              return [...prev, skill];
            });
          };

          // Put selected skills first in chosen order, then remaining skills
          const orderedSkills = [
            ...selectedSkills.filter((s) => (SKILLS as readonly string[]).includes(s)),
            ...SKILLS.filter((s) => !selectedSkills.includes(s)),
          ];

          return (
            <>
              <div className="rounded-2xl border border-[#f3c4b9] bg-[#fff7f5] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold text-wb-coral">
                      ✨ {category ? `${category} 추천 기술 스택` : "스타트업 추천 기술 스택"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-wb-muted">
                      추천을 누르면 선택된 스택이 앞쪽으로 자동 배열됩니다.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={applyRecommended}
                    className="rounded-full bg-wb-coral px-3.5 py-1.5 text-xs font-bold text-white shadow-xs transition hover:bg-wb-coral-hover"
                  >
                    추천 스택 한 번에 적용
                  </button>
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {recommended.map((skill) => {
                    const active = selectedSkills.includes(skill);
                    return (
                      <button
                        key={skill}
                        type="button"
                        onClick={() => toggleSkill(skill)}
                        className={`rounded-full px-3 py-1 text-xs font-bold transition ${
                          active
                            ? "bg-wb-forest text-white"
                            : "border border-[#f3c4b9] bg-white text-wb-coral hover:bg-[#fde8e3]"
                        }`}
                      >
                        {active ? `✓ ${skill}` : `+ ${skill}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {selectedSkills.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 text-xs text-wb-muted">
                  <span className="font-semibold text-wb-ink">선택 배열 ({selectedSkills.length}/10):</span>
                  {selectedSkills.map((skill, idx) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1 rounded-full bg-wb-cream px-2.5 py-1 font-semibold text-wb-ink"
                    >
                      <span className="text-[10px] text-wb-coral">{idx + 1}</span>
                      {skill}
                    </span>
                  ))}
                  <button
                    type="button"
                    onClick={() => setSelectedSkills([])}
                    className="ml-1 text-[11px] text-wb-muted underline hover:text-wb-ink"
                  >
                    초기화
                  </button>
                </div>
              )}

              {selectedSkills.map((skill) => (
                <input key={`hidden-${skill}`} type="hidden" name="skills" value={skill} />
              ))}

              <div className="mt-2 flex flex-wrap gap-2">
                {orderedSkills.map((skill) => {
                  const active = selectedSkills.includes(skill);
                  return (
                    <button
                      key={skill}
                      type="button"
                      onClick={() => toggleSkill(skill)}
                      aria-pressed={active}
                      className={`inline-flex rounded-full border px-4 py-2 text-sm font-medium transition ${
                        active
                          ? "border-wb-coral bg-wb-coral font-bold text-white shadow-xs"
                          : "border-slate-300 bg-white text-slate-700 hover:border-wb-coral/50"
                      }`}
                    >
                      {skill}
                    </button>
                  );
                })}
              </div>
            </>
          );
        })()}
      </fieldset>

      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}

      <div className="flex flex-wrap items-center gap-3">
        {stepped && step > 0 && <button type="button" onClick={() => setStep((s) => s - 1)} className={subButtonClass}>이전</button>}
        {stepped && step < STEPS.length - 1 && <button type="button" onClick={goNext} className={buttonClass}>다음</button>}
        {(!stepped || step === STEPS.length - 1) && (
          <button type="submit" disabled={pending} className={buttonClass}>
            {pending ? "저장하고 있어요…" : mode === "create" ? "프로젝트 등록" : "수정 내용 저장"}
          </button>
        )}
        <Link href={cancelHref} className="text-sm text-slate-600 underline">취소</Link>
      </div>
    </form>
  );
}
