import "server-only";
import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/profile";
import type { UserRole } from "@/lib/constants";
import {
  BASE_LIST_PARAMS, displayStatus, PAGE_SIZE, PROJECT_COLUMNS, TERM_COLUMNS, kstDayEnd, kstDayStart, pickTerms,
  similarScore, similarWords,
  type DisplayStatus, type ListParams, type Project,
} from "./model";
import { sampleFind, sampleProjects, sampleSearch, SAMPLE_CLIENT } from "./sample";
import { syncProjectStatuses } from "./sync";

export { isSupabaseConfigured };

/** 응답이 끝난 뒤 상태 자동 전환을 한 번 실행한다. (sync.ts 설명 참고) */
function scheduleSync() {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return;
  after(() => syncProjectStatuses());
}

export type Viewer = {
  id: string | null;
  role: UserRole | null;
  name: string | null;
  /** 창업가 프로필의 회사 이름·업종 (#98 첫 등록 안내에 씀) */
  companyName?: string | null;
  businessField?: string | null;
};

/** 지금 보는 사람. 로그인 전이면 id 가 null. */
export async function getViewer(): Promise<Viewer> {
  if (!isSupabaseConfigured()) return { id: null, role: null, name: null };
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return { id: null, role: null, name: null };
  const { data } = await supabase.from("profiles").select("role, name, company_name, business_field").eq("id", user.id).maybeSingle();
  return {
    id: user.id,
    role: (data?.role as UserRole | null) ?? null,
    name: data?.name ?? null,
    companyName: data?.company_name ?? null,
    businessField: data?.business_field ?? null,
  };
}

type Row = Omit<Project, "display_status" | "applicant_count">;

/** DB 에 아직 없는 함수·칸을 부를 때 나는 오류인지 (0204~0207 SQL 을 실행하기 전) */
function isMissing(error: { code?: string; message?: string } | null) {
  if (!error) return false;
  return ["PGRST202", "PGRST204", "PGRST205", "42703", "42883", "42P01"].includes(error.code ?? "")
    || /does not exist|could not find/i.test(error.message ?? "");
}

/** 기간제 칸(0204)까지 함께 읽는다. 칸이 아직 없으면 기본 칸만 읽는다. */
const COLUMNS_WITH_TERMS = `${PROJECT_COLUMNS}, ${TERM_COLUMNS}`;
async function withTermsFallback<T>(run: (columns: string) => PromiseLike<{ data: T | null; error: { code?: string; message?: string } | null }>) {
  const first = await run(COLUMNS_WITH_TERMS);
  if (!isMissing(first.error)) return first;
  return run(PROJECT_COLUMNS);
}

async function withCounts(rows: Row[], known?: Map<string, number>): Promise<Project[]> {
  const counts = known ?? new Map<string, number>();
  if (rows.length && !known) {
    const supabase = await createClient();
    const { data, error } = await supabase.rpc("project_applicant_counts", { p_project_ids: rows.map((r) => r.id) });
    // 지원 테이블(0300)이 아직 없으면 숫자만 0으로 두고 계속 보여 준다.
    if (!error) for (const c of (data ?? []) as { project_id: string; applicant_count: number }[]) counts.set(c.project_id, c.applicant_count);
  }
  const now = Date.now();
  return rows.map((r) => ({
    ...r,
    ...pickTerms(r),
    budget: Number(r.budget),
    skills: r.skills ?? [],
    display_status: displayStatus(r.status, r.recruit_start_at, r.recruit_end_at, now),
    applicant_count: counts.get(r.id) ?? 0,
  }));
}

export type ListResult = { items: Project[]; total: number };

export async function searchProjects(params: ListParams, perPage = PAGE_SIZE): Promise<ListResult> {
  if (!isSupabaseConfigured()) return sampleSearch(params, perPage);
  scheduleSync();
  const supabase = await createClient();
  // 새 검색 함수(0205): 검색 대상(#56), 지원 적은 순(#57), 유형(#58)
  const hasLocation = Boolean(params.location);
  const v2 = await supabase.rpc("search_projects_v2", {
    p_q: params.q || null,
    p_target: params.target,
    p_category: params.category || null,
    p_budget_min: params.budgetMin,
    p_budget_max: params.budgetMax,
    p_skills: params.skills.length ? params.skills : null,
    p_deadline_from: params.deadlineFrom ? kstDayStart(params.deadlineFrom) : null,
    p_deadline_to: params.deadlineTo ? kstDayEnd(params.deadlineTo) : null,
    p_status: params.status || null,
    p_project_type: params.projectType || null,
    p_sort: params.sort,
    p_limit: hasLocation ? 200 : perPage,
    p_offset: hasLocation ? 0 : (params.page - 1) * perPage,
  });
  if (!isMissing(v2.error)) {
    if (v2.error) throw new Error("프로젝트 목록을 불러오지 못했습니다.");
    const rows = (v2.data ?? []) as (Row & { applicant_count: number; total_count: number })[];
    const counts = new Map(rows.map((r) => [r.id, Number(r.applicant_count)]));
    const hydrated = await withCounts(rows, counts);
    if (hasLocation) {
      const matched = hydrated.filter(
        (item) => item.client_location === params.location || item.work_location === params.location
      );
      const start = (params.page - 1) * perPage;
      return { items: matched.slice(start, start + perPage), total: matched.length };
    }
    return { items: hydrated, total: rows.length ? Number(rows[0].total_count) : 0 };
  }
  // 0205 를 실행하기 전: 0202 의 옛 함수로. 검색 대상은 제목+설명, 지원 적은 순은 최신순, 유형은 거르지 않는다.
  const { data, error } = await supabase.rpc("search_projects", {
    p_q: params.q || null,
    p_category: params.category || null,
    p_budget_min: params.budgetMin,
    p_budget_max: params.budgetMax,
    p_skills: params.skills.length ? params.skills : null,
    p_deadline_from: params.deadlineFrom ? kstDayStart(params.deadlineFrom) : null,
    p_deadline_to: params.deadlineTo ? kstDayEnd(params.deadlineTo) : null,
    p_status: params.status || null,
    p_sort: params.sort === "applicants" ? "latest" : params.sort,
    p_limit: perPage,
    p_offset: (params.page - 1) * perPage,
  });
  if (error) throw new Error("프로젝트 목록을 불러오지 못했습니다.");
  const rows = (data ?? []) as (Row & { total_count: number })[];
  return { items: await withCounts(rows), total: rows.length ? Number(rows[0].total_count) : 0 };
}

export async function getProject(id: string): Promise<Project | null> {
  if (!isSupabaseConfigured()) return sampleFind(id);
  scheduleSync();
  const supabase = await createClient();
  const { data, error } = await withTermsFallback((columns) =>
    supabase.from("projects").select(columns).eq("id", id).is("deleted_at", null).maybeSingle());
  if (error) throw new Error("프로젝트를 불러오지 못했습니다.");
  if (!data) return null;
  return (await withCounts([data as unknown as Row]))[0];
}

export type ClientSummary = { id: string; name: string | null; company_name: string | null; business_field: string | null };

export async function getClientSummary(clientId: string): Promise<ClientSummary | null> {
  if (!isSupabaseConfigured()) return clientId === SAMPLE_CLIENT.id ? SAMPLE_CLIENT : null;
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select("id, name, company_name, business_field").eq("id", clientId).maybeSingle();
  return data ?? null;
}

/** 같은 카테고리이거나 기술이 겹치는 모집 중 프로젝트. 겹치는 것이 많은 순으로 최대 4개. */
export async function getRecommended(project: Project): Promise<Project[]> {
  const base: ListParams = { ...BASE_LIST_PARAMS, status: "recruiting" };
  const [sameCategory, sameSkills] = await Promise.all([
    searchProjects({ ...base, category: project.category }, 20),
    project.skills.length ? searchProjects({ ...base, skills: project.skills }, 20) : Promise.resolve<ListResult>({ items: [], total: 0 }),
  ]);
  const byId = new Map<string, Project>();
  for (const p of [...sameCategory.items, ...sameSkills.items]) if (p.id !== project.id) byId.set(p.id, p);
  const score = (p: Project) =>
    (p.category === project.category ? 2 : 0) + p.skills.filter((s) => project.skills.includes(s)).length;
  return [...byId.values()].sort((a, b) => score(b) - score(a) || b.created_at.localeCompare(a.created_at)).slice(0, 4);
}

export async function listMyProjects(userId: string): Promise<Project[]> {
  if (!isSupabaseConfigured()) return sampleProjects().filter((p) => p.client_id === SAMPLE_CLIENT.id);
  scheduleSync();
  const supabase = await createClient();
  const { data, error } = await withTermsFallback((columns) => supabase.from("projects").select(columns)
    .eq("client_id", userId).is("deleted_at", null).order("created_at", { ascending: false }));
  if (error) throw new Error("내 프로젝트를 불러오지 못했습니다.");
  return withCounts((data ?? []) as unknown as Row[]);
}

export async function listMyBookmarks(userId: string): Promise<Project[]> {
  if (!isSupabaseConfigured()) return sampleProjects().filter((p) => p.display_status === "recruiting").slice(0, 3);
  const supabase = await createClient();
  const { data, error } = await withTermsFallback((columns) => supabase.from("bookmarks")
    .select(`created_at, projects(${columns})`)
    .eq("user_id", userId).order("created_at", { ascending: false }));
  if (error) throw new Error("북마크를 불러오지 못했습니다.");
  // 삭제된 프로젝트는 조회 규칙에 막혀 projects 가 비어 있으므로 건너뛴다.
  const rows = ((data ?? []) as unknown as { projects: Row | Row[] | null }[])
    .map((b) => (Array.isArray(b.projects) ? b.projects[0] : b.projects))
    .filter((p): p is Row => Boolean(p));
  return withCounts(rows);
}

export async function isBookmarked(userId: string, projectId: string): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  const supabase = await createClient();
  const { data } = await supabase.from("bookmarks").select("project_id").eq("user_id", userId).eq("project_id", projectId).maybeSingle();
  return Boolean(data);
}

/** 문장으로 비슷한 프로젝트 찾기 (이슈 #60). 0207 함수가 없으면 최근 프로젝트 50개 안에서 같은 규칙으로 고른다. */
export async function findSimilarProjects(text: string, limit = 10): Promise<Project[]> {
  const words = similarWords(text);
  if (!words.length) return [];
  const pick = (items: Project[]) => items
    .map((p) => ({ p, score: similarScore(p, words) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || b.p.created_at.localeCompare(a.p.created_at))
    .slice(0, limit).map((x) => x.p);
  if (!isSupabaseConfigured()) return pick(sampleProjects());
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("similar_projects", { p_text: text.slice(0, 500), p_limit: limit });
  if (!isMissing(error)) {
    if (error) throw new Error("비슷한 프로젝트를 찾지 못했습니다.");
    const rows = (data ?? []) as Row[];
    const ids = rows.map((r) => r.id);
    if (!ids.length) return [];
    // 기간제 칸까지 붙이려고 같은 프로젝트를 한 번 더 읽고, 함수가 준 순서대로 놓는다.
    const full = await withTermsFallback((columns) => supabase.from("projects").select(columns).in("id", ids).is("deleted_at", null));
    const byId = new Map(((full.data ?? []) as unknown as Row[]).map((r) => [r.id, r]));
    return withCounts(ids.map((id) => byId.get(id)).filter((r): r is Row => Boolean(r)));
  }
  const recent = await searchProjects({ ...BASE_LIST_PARAMS }, 50);
  return pick(recent.items);
}

export type SavedFilter = { id: string; name: string; query: string };

/** 로그인한 사람이 저장한 필터 (0206). 표가 아직 없거나 로그인 전이면 null — 화면에서 저장 칸을 숨긴다. */
export async function listSavedFilters(userId: string | null): Promise<SavedFilter[] | null> {
  if (!userId || !isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("saved_filters").select("id, name, query")
    .eq("user_id", userId).is("deleted_at", null).order("created_at", { ascending: false });
  if (error) return null;
  return (data ?? []) as SavedFilter[];
}

export type { DisplayStatus };
