"use client";

import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CATEGORIES, SKILLS } from "@/lib/constants";
import { activeFilterCount, displayStatusLabels, LOCATIONS, projectTypeLabels, searchTargetLabels, type ListParams, type ProjectType, type SearchTarget } from "./model";
import { buttonClass, inputClass, subButtonClass } from "./ui";

/** 목록의 검색·필터 폼. 자바스크립트가 켜진 환경에서는 스크롤 위치를 유지한 채 주소(?)를 바꿉니다. */
export function ProjectFilters({ params }: { params: ListParams }) {
  const router = useRouter();
  const count = activeFilterCount(params);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const search = new URLSearchParams();
    for (const [key, rawValue] of formData.entries()) {
      const value = String(rawValue).trim();
      if (!value) continue;
      if (key === "target" && value === "all") continue;
      search.append(key, value);
    }
    const query = search.toString();
    router.push(query ? `/projects?${query}` : "/projects", { scroll: false });
  }

  return (
    // 주소 조건이 바뀌면 폼을 새로 그린다. "필터 초기화"(화면 이동 없이 주소만 바뀜) 뒤에 전 조건이 칸에 남지 않게 한다.
    <form key={JSON.stringify(params)} action="/projects" method="get" onSubmit={handleSubmit} className="wb-card mb-6 space-y-4 p-5 sm:p-6">
      {params.sort !== "latest" && <input type="hidden" name="sort" value={params.sort} />}
      <div className="flex flex-wrap gap-3">
        <label className="shrink-0">
          <span className="sr-only">검색 대상</span>
          <select name="target" defaultValue={params.target} className="h-full rounded-lg border border-slate-300 bg-background p-3 focus:outline-2 focus:outline-teal-600">
            {(Object.keys(searchTargetLabels) as SearchTarget[]).map((t) => <option key={t} value={t}>{searchTargetLabels[t]}</option>)}
          </select>
        </label>
        <label className="min-w-0 flex-1">
          <span className="sr-only">키워드</span>
          <input type="search" name="q" defaultValue={params.q} maxLength={100} placeholder="키워드 검색 (예: 쇼핑몰, React)"
            className="w-full rounded-lg border border-slate-300 bg-background p-3 focus:outline-2 focus:outline-teal-600" />
        </label>
        <button type="submit" className={buttonClass}>검색</button>
      </div>

      <details open={count > 0} className="group">
        <summary className="cursor-pointer text-sm font-semibold text-slate-700">
          필터 {count > 0 && <span className="ml-1 rounded-full bg-teal-800 px-2 py-0.5 text-xs text-white">{count}</span>}
        </summary>
        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <label className="block text-sm font-semibold">프로젝트 유형
            <select name="type" defaultValue={params.projectType} className={inputClass}>
              <option value="">전체</option>
              {(Object.keys(projectTypeLabels) as ProjectType[]).map((t) => <option key={t} value={t}>{projectTypeLabels[t]}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">카테고리
            <select name="category" defaultValue={params.category} className={inputClass}>
              <option value="">전체</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">모집 상태
            <select name="status" defaultValue={params.status} className={inputClass}>
              <option value="">전체</option>
              {(Object.keys(displayStatusLabels) as (keyof typeof displayStatusLabels)[]).map((s) => <option key={s} value={s}>{displayStatusLabels[s]}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">지역 · 근무 형태
            <select name="location" defaultValue={params.location} className={inputClass}>
              <option value="">전국 · 전체</option>
              {LOCATIONS.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
            </select>
          </label>
          <div className="text-sm font-semibold">예산 범위 (원)
            <div className="mt-2 flex items-center gap-2">
              <input type="number" name="budget_min" min={0} step={1} defaultValue={params.budgetMin ?? ""} aria-label="최소 예산" placeholder="최소"
                className="w-full rounded-lg border border-slate-300 bg-background p-3 focus:outline-2 focus:outline-teal-600" />
              <span aria-hidden>~</span>
              <input type="number" name="budget_max" min={0} step={1} defaultValue={params.budgetMax ?? ""} aria-label="최대 예산" placeholder="최대"
                className="w-full rounded-lg border border-slate-300 bg-background p-3 focus:outline-2 focus:outline-teal-600" />
            </div>
          </div>
          <div className="text-sm font-semibold">모집 마감일 범위
            <div className="mt-2 flex items-center gap-2">
              <input type="date" name="deadline_from" defaultValue={params.deadlineFrom} aria-label="마감일 시작"
                className="w-full rounded-lg border border-slate-300 bg-background p-3 focus:outline-2 focus:outline-teal-600" />
              <span aria-hidden>~</span>
              <input type="date" name="deadline_to" defaultValue={params.deadlineTo} aria-label="마감일 끝"
                className="w-full rounded-lg border border-slate-300 bg-background p-3 focus:outline-2 focus:outline-teal-600" />
            </div>
          </div>
        </div>
        <fieldset className="mt-5">
          <legend className="text-sm font-semibold">기술 스택 <span className="font-normal text-slate-500">(하나라도 맞으면 보여요)</span></legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {SKILLS.map((skill) => (
              <label key={skill} className="cursor-pointer">
                <input type="checkbox" name="skills" value={skill} defaultChecked={params.skills.includes(skill)} className="peer sr-only" />
                <span className="inline-flex rounded-full border border-slate-300 px-3 py-1.5 text-sm peer-checked:border-teal-800 peer-checked:bg-teal-800 peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-teal-600">{skill}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div className="mt-5 flex flex-wrap gap-3">
          <button type="submit" className={buttonClass}>필터 적용</button>
          <Link href="/projects" scroll={false} className={subButtonClass}>필터 초기화</Link>
        </div>
      </details>
    </form>
  );
}
