// 2번(프로젝트) 공용: 타입, 한글 이름표, 입력 검사, 날짜·금액 표시.
// 화면 이름표와 상태값은 docs/TEAM.md 2장 그대로입니다.
import { CATEGORIES, SKILLS } from "@/lib/constants";

export type DisplayStatus = "scheduled" | "recruiting" | "closed";

/** 외부 목록·상세에 보이는 상태. 모집 예정·모집 중 외에는 모두 "모집 마감" (TEAM.md) */
export const displayStatusLabels: Record<DisplayStatus, string> = {
  scheduled: "모집 예정",
  recruiting: "모집 중",
  closed: "모집 마감",
};

/** 창업가의 "내 프로젝트"에서 보이는 거래 단계 상태 (TEAM.md 의 projects.status 전체) */
export const dealStatusLabels: Record<string, string> = {
  scheduled: "모집 예정",
  recruiting: "모집 중",
  closed: "모집 마감",
  contract_pending: "계약 대기",
  in_progress: "작업 중",
  delivered: "완료 승인 대기",
  completed: "완료",
  cancelled: "취소",
};

export type Project = {
  id: string;
  client_id: string;
  title: string;
  description: string;
  category: string;
  skills: string[];
  budget: number;
  recruit_start_at: string;
  recruit_end_at: string;
  status: string;
  display_status: DisplayStatus;
  created_at: string;
  applicant_count: number;
} & ProjectTerms;

// ---------- 외주·기간제 (이슈 #58) ----------

export type ProjectType = "outsourcing" | "term";
export const projectTypeLabels: Record<ProjectType, string> = { outsourcing: "외주", term: "기간제" };
/** 기간제 레벨 */
export const LEVELS = ["초급", "중급", "고급", "특급"] as const;
/** 근무 위치·클라이언트 위치 (시·도 + 원격) */
export const LOCATIONS = [
  "원격", "서울", "경기", "인천", "부산", "대구", "광주", "대전", "울산", "세종",
  "강원", "충북", "충남", "전북", "전남", "경북", "경남", "제주",
] as const;

/** 0204_project_types.sql 의 칸. DB 에 칸이 아직 없으면 외주·빈 값으로 본다. */
export type ProjectTerms = {
  project_type: ProjectType;
  client_location: string | null;
  term_role: string | null;
  term_level: string | null;
  career_min: number | null;
  career_max: number | null;
  monthly_amount: number | null;
  work_location: string | null;
};
export const TERM_COLUMNS = "project_type, client_location, term_role, term_level, career_min, career_max, monthly_amount, work_location";
export const DEFAULT_TERMS: ProjectTerms = {
  project_type: "outsourcing", client_location: null, term_role: null, term_level: null,
  career_min: null, career_max: null, monthly_amount: null, work_location: null,
};
/** DB 줄에서 기간제 칸만 골라 안전한 값으로 */
export function pickTerms(row: Partial<Record<keyof ProjectTerms, unknown>>): ProjectTerms {
  const n = (v: unknown) => (v === null || v === undefined ? null : Number(v));
  const t = (v: unknown) => (typeof v === "string" && v ? v : null);
  return {
    project_type: row.project_type === "term" ? "term" : "outsourcing",
    client_location: t(row.client_location),
    term_role: t(row.term_role),
    term_level: t(row.term_level),
    career_min: n(row.career_min),
    career_max: n(row.career_max),
    monthly_amount: n(row.monthly_amount),
    work_location: t(row.work_location),
  };
}
/** "경력 3~7년" 같은 글 */
export function careerText(min: number | null, max: number | null) {
  if (min === null && max === null) return "경력 무관";
  if (max === null) return `경력 ${min}년 이상`;
  if (min === null) return `경력 ${max}년 이하`;
  return min === max ? `경력 ${min}년` : `경력 ${min}~${max}년`;
}

export const PROJECT_COLUMNS =
  "id, client_id, title, description, category, skills, budget, recruit_start_at, recruit_end_at, status, created_at";

/** DB 의 status 가 시간을 아직 못 따라갔어도, 시간을 기준으로 화면 상태를 맞춘다. (0202 의 project_display_status 와 같은 규칙) */
export function displayStatus(status: string, start: string, end: string, now = Date.now()): DisplayStatus {
  const s = new Date(start).getTime();
  const e = new Date(end).getTime();
  if (status === "scheduled" && s > now) return "scheduled";
  if ((status === "scheduled" || status === "recruiting") && e > now) return "recruiting";
  return "closed";
}

/** 내 프로젝트 화면의 상태 이름. 모집 단계는 시간 기준으로 맞추고, 그 뒤 단계는 DB 값 그대로. */
export function dealStatusLabel(project: Pick<Project, "status" | "recruit_start_at" | "recruit_end_at">, now = Date.now()) {
  if (["scheduled", "recruiting", "closed"].includes(project.status)) {
    return displayStatusLabels[displayStatus(project.status, project.recruit_start_at, project.recruit_end_at, now)];
  }
  return dealStatusLabels[project.status] ?? project.status;
}

// ---------- 목록 검색 조건 ----------

export const PAGE_SIZE = 10;
export type SortKey = "latest" | "deadline" | "budget" | "applicants";
export const sortLabels: Record<SortKey, string> = {
  latest: "최신순",
  deadline: "마감 임박순",
  budget: "예산 높은순",
  applicants: "지원 적은순",
};

/** 검색어를 어디에서 찾을지 (이슈 #56) */
export type SearchTarget = "all" | "title" | "skills" | "description";
export const searchTargetLabels: Record<SearchTarget, string> = {
  all: "전체",
  title: "제목",
  skills: "관련 기술",
  description: "프로젝트 내용",
};

export type ListParams = {
  q: string;
  category: string;
  skills: string[];
  budgetMin: number | null;
  budgetMax: number | null;
  deadlineFrom: string; // YYYY-MM-DD (한국 날짜)
  deadlineTo: string;
  status: DisplayStatus | "";
  sort: SortKey;
  page: number;
  target: SearchTarget;
  projectType: ProjectType | "";
  location: string;
};

/** 아무 조건 없는 목록 조건 */
export const BASE_LIST_PARAMS: ListParams = {
  q: "", category: "", skills: [], budgetMin: null, budgetMax: null,
  deadlineFrom: "", deadlineTo: "", status: "", sort: "latest", page: 1,
  target: "all", projectType: "", location: "",
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}
function toInt(value: string | undefined) {
  if (!value || !/^\d{1,13}$/.test(value.trim())) return null;
  return Number(value.trim());
}

export function isDateString(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** 주소의 ? 뒤 값을 믿지 않고 하나씩 검사해서 안전한 값만 남긴다. */
export function parseListParams(raw: RawParams): ListParams {
  const rawSkills = raw.skills === undefined ? [] : Array.isArray(raw.skills) ? raw.skills : [raw.skills];
  const category = first(raw.category) ?? "";
  const status = first(raw.status) ?? "";
  const sort = first(raw.sort) ?? "latest";
  const from = first(raw.deadline_from) ?? "";
  const to = first(raw.deadline_to) ?? "";
  const page = toInt(first(raw.page)) ?? 1;
  const target = first(raw.target) ?? "all";
  const projectType = first(raw.type) ?? "";
  const rawLocation = first(raw.location) ?? "";
  return {
    q: (first(raw.q) ?? "").trim().slice(0, 100),
    category: (CATEGORIES as readonly string[]).includes(category) ? category : "",
    skills: [...new Set(rawSkills.filter((s): s is string => (SKILLS as readonly string[]).includes(s)))],
    budgetMin: toInt(first(raw.budget_min)),
    budgetMax: toInt(first(raw.budget_max)),
    deadlineFrom: isDateString(from) ? from : "",
    deadlineTo: isDateString(to) ? to : "",
    status: status === "scheduled" || status === "recruiting" || status === "closed" ? status : "",
    sort: sort === "deadline" || sort === "budget" || sort === "applicants" ? sort : "latest",
    page: Math.min(Math.max(page, 1), 1000),
    target: target === "title" || target === "skills" || target === "description" ? target : "all",
    projectType: projectType === "outsourcing" || projectType === "term" ? projectType : "",
    location: (LOCATIONS as readonly string[]).includes(rawLocation) ? rawLocation : "",
  };
}

/** 목록 주소 만들기. 기본값과 같은 항목은 주소에서 뺀다. */
export function listHref(params: ListParams, overrides: Partial<ListParams> = {}) {
  const p = { ...params, ...overrides };
  const query = new URLSearchParams();
  if (p.q) query.set("q", p.q);
  if (p.target !== "all") query.set("target", p.target);
  if (p.projectType) query.set("type", p.projectType);
  if (p.category) query.set("category", p.category);
  if (p.location) query.set("location", p.location);
  for (const s of p.skills) query.append("skills", s);
  if (p.budgetMin !== null) query.set("budget_min", String(p.budgetMin));
  if (p.budgetMax !== null) query.set("budget_max", String(p.budgetMax));
  if (p.deadlineFrom) query.set("deadline_from", p.deadlineFrom);
  if (p.deadlineTo) query.set("deadline_to", p.deadlineTo);
  if (p.status) query.set("status", p.status);
  if (p.sort !== "latest") query.set("sort", p.sort);
  if (p.page > 1) query.set("page", String(p.page));
  const text = query.toString();
  return text ? `/projects?${text}` : "/projects";
}

/** 활성화된 필터 개수 (검색어·정렬·페이지는 제외) */
export function activeFilterCount(p: ListParams) {
  return [p.projectType, p.category, p.location, p.skills.length, p.budgetMin !== null, p.budgetMax !== null, p.deadlineFrom, p.deadlineTo, p.status].filter(Boolean).length;
}

// ---------- 날짜·금액 (한국 시간 기준) ----------

/** 지금 시각(밀리초). 화면은 요청마다 서버에서 새로 그려지므로(connection()) 읽어도 안전합니다. */
export function currentTime() {
  return Date.now();
}

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function kstDate(iso: string | number | Date) {
  return new Date(new Date(iso).getTime() + KST_OFFSET_MS).toISOString().slice(0, 10);
}
export const kstDayStart = (date: string) => `${date}T00:00:00+09:00`;
export const kstDayEnd = (date: string) => `${date}T23:59:59+09:00`;

export function formatDate(iso: string) {
  const [y, m, d] = kstDate(iso).split("-");
  return `${y}.${m}.${d}.`;
}

export function money(amount: number) {
  return amount > 0 ? `${Number(amount).toLocaleString("ko-KR")}원` : "예산 협의";
}

/** "마감까지 N일" 같은 남은 기간 글 */
export function remainingText(end: string, now = Date.now()) {
  const left = new Date(end).getTime() - now;
  if (left <= 0) return "마감";
  const days = Math.floor(left / 86_400_000);
  if (days >= 1) return `마감까지 ${days}일`;
  const hours = Math.floor(left / 3_600_000);
  return hours >= 1 ? `마감까지 ${hours}시간` : "곧 마감";
}

export function isNew(createdAt: string, now = Date.now()) {
  return now - new Date(createdAt).getTime() < 3 * 86_400_000;
}

// ---------- 등록·수정 입력 검사 ----------

export type ProjectInput = {
  title: string;
  description: string;
  category: string;
  skills: string[];
  budget: number;
  startDate: string;
  endDate: string;
  terms: ProjectTerms;
};
export type FormState = { error?: string; message?: string };
export const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const MAX_BUDGET = 999_999_999_999;

export function parseProjectForm(form: FormData): { ok: true; value: ProjectInput } | { ok: false; error: string } {
  const text = (name: string) => String(form.get(name) ?? "").trim();
  const title = text("title");
  const description = text("description");
  const category = text("category");
  const skills = [...new Set(form.getAll("skills").map(String))];
  const budgetText = text("budget").replace(/,/g, "");
  const startDate = text("start_date");
  const endDate = text("end_date");

  if (title.length < 2 || title.length > 100) return { ok: false, error: "제목은 2~100자로 입력해 주세요." };
  if (description.length < 10 || description.length > 5000) return { ok: false, error: "설명은 10~5,000자로 입력해 주세요." };
  if (!(CATEGORIES as readonly string[]).includes(category)) return { ok: false, error: "카테고리를 선택해 주세요." };
  if (skills.length > 10 || skills.some((s) => !(SKILLS as readonly string[]).includes(s))) {
    return { ok: false, error: "기술 스택은 목록에서 최대 10개까지 고를 수 있습니다." };
  }
  if (!/^\d{1,12}$/.test(budgetText) || Number(budgetText) > MAX_BUDGET) {
    return { ok: false, error: "예산은 0 이상의 숫자(원 단위)로 입력해 주세요." };
  }
  if (!isDateString(startDate) || !isDateString(endDate)) return { ok: false, error: "모집 시작일과 마감일을 선택해 주세요." };
  if (endDate < startDate) return { ok: false, error: "모집 마감일은 시작일보다 같거나 뒤여야 합니다." };
  const terms = parseTerms(text);
  if (!terms.ok) return terms;
  return { ok: true, value: { title, description, category, skills, budget: Number(budgetText), startDate, endDate, terms: terms.value } };
}

/** 외주·기간제 칸 검사 (0204 의 DB 규칙과 같음) */
function parseTerms(text: (name: string) => string): { ok: true; value: ProjectTerms } | { ok: false; error: string } {
  const type = text("project_type") === "term" ? "term" : "outsourcing";
  const place = (value: string) => ((LOCATIONS as readonly string[]).includes(value) ? value : null);
  const years = (value: string) => (/^\d{1,2}$/.test(value) && Number(value) <= 50 ? Number(value) : null);
  if (type === "outsourcing") {
    const location = text("client_location");
    if (location && !place(location)) return { ok: false, error: "클라이언트 위치를 목록에서 골라 주세요." };
    return { ok: true, value: { ...DEFAULT_TERMS, client_location: place(location) } };
  }
  const role = text("term_role");
  const level = text("term_level");
  const minText = text("career_min");
  const maxText = text("career_max");
  const monthlyText = text("monthly_amount").replace(/,/g, "");
  const workLocation = place(text("work_location"));
  if (role.length < 1 || role.length > 40) return { ok: false, error: "기간제 역할을 1~40자로 입력해 주세요. (예: 프론트엔드 개발자)" };
  if (!(LEVELS as readonly string[]).includes(level)) return { ok: false, error: "기간제 레벨을 골라 주세요." };
  const min = minText ? years(minText) : null;
  const max = maxText ? years(maxText) : null;
  if ((minText && min === null) || (maxText && max === null)) return { ok: false, error: "경력은 0~50 사이의 년수로 입력해 주세요." };
  if (min !== null && max !== null && min > max) return { ok: false, error: "최소 경력이 최대 경력보다 클 수 없습니다." };
  if (!/^\d{1,12}$/.test(monthlyText)) return { ok: false, error: "월 금액은 0 이상의 숫자(원 단위)로 입력해 주세요." };
  if (!workLocation) return { ok: false, error: "근무 위치를 골라 주세요." };
  return {
    ok: true,
    value: {
      project_type: "term", client_location: null, term_role: role, term_level: level,
      career_min: min, career_max: max, monthly_amount: Number(monthlyText), work_location: workLocation,
    },
  };
}

/** DB 와 서버 동작에서 올라오는 영어 오류 이름을 쉬운 한국어로 */
export function projectErrorText(message: string) {
  const errors: [string, string][] = [
    ["HAS_APPLICANTS_CLOSE_FIRST", "지원자가 있는 프로젝트는 먼저 모집을 마감한 뒤 삭제할 수 있습니다."],
    ["STATUS_CHANGE_NOT_ALLOWED", "프로젝트 상태는 직접 바꿀 수 없습니다. 모집 마감 등은 해당 버튼으로 해 주세요."],
    ["HAS_APPLICANTS", "지원자가 있는 프로젝트는 예산과 모집 마감일을 바꿀 수 없습니다."],
    ["cannot delete this project", "삭제할 수 없는 프로젝트입니다. 계약이 진행 중이거나 이미 삭제된 프로젝트일 수 있습니다."],
    ["OWNER_REQUIRED", "이 프로젝트를 등록한 창업가만 처리할 수 있습니다."],
    ["PROJECT_NOT_FOUND", "프로젝트를 찾을 수 없습니다."],
    ["INVALID_PROJECT_STATUS", "모집 중인 프로젝트만 마감할 수 있습니다."],
    ["NOT_DUE", "아직 모집 마감일이 되지 않았습니다."],
  ];
  return errors.find(([code]) => message.includes(code))?.[1] ?? "처리하지 못했습니다. 잠시 후 다시 시도해 주세요.";
}

// ---------- 문장으로 비슷한 프로젝트 찾기 (이슈 #60, 0207 similar_projects 와 같은 규칙) ----------

/** 문장을 낱말로 나눈다. 2글자 이상, 최대 20개. 한글로 끝나는 3글자 이상 낱말은 끝 한 글자(조사)를 뗀 낱말도 넣는다. */
export function similarWords(text: string) {
  const words = new Set<string>();
  for (const raw of text.slice(0, 500).split(/[^0-9A-Za-z가-힣]+/)) {
    const w = raw.toLowerCase();
    if (w.length >= 2) words.add(w);
    if (w.length >= 3 && /[가-힣]$/.test(w)) words.add(w.slice(0, -1));
  }
  return [...words].slice(0, 20);
}

/** 제목 3점, 기술 2점, 설명 1점 */
export function similarScore(project: Pick<Project, "title" | "description" | "skills">, words: string[]) {
  const title = project.title.toLowerCase();
  const description = project.description.toLowerCase();
  const skills = project.skills.map((s) => s.toLowerCase());
  return words.reduce((sum, w) => sum
    + (title.includes(w) ? 3 : 0)
    + (skills.some((s) => s.includes(w)) ? 2 : 0)
    + (description.includes(w) ? 1 : 0), 0);
}
