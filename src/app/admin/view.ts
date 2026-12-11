import type { AdminTable } from "@/lib/admin-tables";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MONEY = new Set([
  "budget",
  "amount",
  "proposed_amount",
  "agreed_amount",
  "total_amount",
  "hourly_rate",
  "fee_amount",
  "payout_amount",
]);

const PILL_KEYS = ["status", "role", "kind", "type"] as const;
const LEAD_KEYS = ["title", "name", "business_name", "email", "order_id"];
const ACCENT = new Set(["rejected", "cancelled", "failed", "refunded"]);

const TYPE_KO: Record<string, string> = {
  application_submitted: "지원 접수",
  application_accepted: "지원 수락",
  application_auto_rejected: "자동 거절",
  application_rejected: "지원 거절",
  project_closed: "모집 마감",
  amount_proposed: "금액 제안",
  amount_agreed: "금액 합의",
  amount_declined: "합의 거절",
  contract_signed: "계약 체결",
  payment_completed: "결제 완료",
  delivery_requested: "작업 완료 보고",
  delivery_approved: "완료 승인",
  review_requested: "리뷰 요청",
  extension_requested: "기간 연장 요청",
  extension_decided: "기간 연장 결과",
  deal_cancelled: "거래 취소",
};

const COLUMN_KO: Record<string, string> = {
  user_id: "회원",
  client_id: "의뢰인",
  freelancer_id: "프리랜서",
  project_id: "프로젝트",
  payment_id: "결제",
  contract_id: "계약",
  reviewer_id: "작성자",
  reviewee_id: "대상",
  requester_id: "신청자",
  order_id: "주문",
  email: "이메일",
  query: "조건",
  note: "메모",
  created_at: "등록",
  read_at: "읽음",
  meet_at: "미팅",
  approved_at: "승인",
  paid_out_at: "정산",
  recruit_start_at: "모집 시작",
  recruit_end_at: "모집 마감",
  start_date: "시작",
  end_date: "종료",
  client_signed_at: "의뢰인 서명",
  freelancer_signed_at: "프리랜서 서명",
};

export const TABLE_HINT: Record<string, string> = {
  profiles: "이름과 역할",
  profile_entries: "학력, 자격, 수상, 작품",
  projects: "제목과 모집 상태",
  bookmarks: "저장한 프로젝트",
  saved_filters: "다시 쓰는 검색 조건",
  applications: "제안 금액과 상태",
  application_requests: "의뢰인이 보낸 요청",
  notifications: "제목과 종류",
  ai_estimates: "참고용 총액",
  contracts: "합의 금액과 진행",
  meetings: "만날 시각",
  payments: "금액과 결제 상태",
  payment_parts: "나눠 보낸 금액",
  tax_invoice_requests: "사업자 이름",
  reviews: "별점",
  support_messages: "이름과 이메일",
};

export function seoulLabel(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString("ko-KR", { timeZone: "Asia/Seoul", dateStyle: "medium", timeStyle: "short" });
}

export function isTimeKey(key: string) {
  return key.endsWith("_at") || key === "start_date" || key === "end_date";
}

function plain(value: unknown) {
  if (value == null || value === "") return "";
  if (Array.isArray(value)) return value.map(String).filter(Boolean).join(", ");
  if (typeof value === "object") return "";
  return String(value).trim();
}

function isUuid(value: string) {
  return UUID.test(value);
}

function clip(value: string, max = 64) {
  const text = value.replace(/\s+/g, " ").trim();
  return text.length <= max ? text : `${text.slice(0, max)}…`;
}

function money(value: string) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "";
  return `${new Intl.NumberFormat("ko-KR").format(amount)}원`;
}

export function optionLabel(table: AdminTable, key: string, value: string) {
  if (!value) return "";
  if (key === "type") return TYPE_KO[value] ?? "알림";
  const field = table.fields.find((item) => item.key === key);
  return field?.options?.find((option) => option.value === value)?.label ?? "";
}

export type PillTone = "good" | "wait" | "bad" | "neutral" | "role";

const GOOD = new Set(["recruiting", "accepted", "signed", "paid", "paid_out", "completed", "in_progress", "discussing"]);
const WAIT = new Set(["pending", "ready", "negotiating", "signing", "contract_pending", "delivered", "scheduled"]);

function pillTone(key: string, value: string): PillTone {
  if (key === "role") return "role";
  if (ACCENT.has(value)) return "bad";
  if (GOOD.has(value)) return "good";
  if (WAIT.has(value)) return "wait";
  return "neutral";
}

export type RowBits = {
  lead: string;
  meta: string[];
  pill: { label: string; tone: PillTone } | null;
  deleted: boolean;
};

export function rowBits(table: AdminTable, row: Record<string, unknown>): RowBits {
  const deletedAt = plain(row.deleted_at);
  const pillKey = PILL_KEYS.find((key) => plain(row[key]));
  const pillValue = pillKey ? plain(row[pillKey]) : "";
  const pillLabel = pillKey ? optionLabel(table, pillKey, pillValue) : "";
  const used = new Set<string>(["deleted_at"]);
  if (pillKey) used.add(pillKey);

  let lead = "";
  for (const key of LEAD_KEYS) {
    if (!table.list.includes(key) && !(key in row)) continue;
    if (!table.list.includes(key) && key !== "title" && key !== "name" && key !== "business_name") continue;
    const text = plain(row[key]);
    if (!text || isUuid(text)) continue;
    lead = clip(text, 72);
    used.add(key);
    break;
  }

  if (!lead) {
    for (const key of table.list) {
      if (used.has(key) || isTimeKey(key)) continue;
      const text = plain(row[key]);
      if (!text || isUuid(text)) continue;
      if (MONEY.has(key)) lead = money(text);
      else if (key === "rating") lead = `${text}점`;
      else lead = clip(text);
      if (lead) {
        used.add(key);
        break;
      }
    }
  }
  if (!lead || isUuid(lead)) lead = table.label;

  const times: string[] = [];
  const shorts: string[] = [];
  const rest: string[] = [];
  const pushMeta = (key: string, text: string) => {
    if (!text || used.has(key)) return;
    if (isUuid(text)) {
      const label = COLUMN_KO[key];
      if (label) shorts.push(`${label} ${text.slice(-4).toUpperCase()}`);
      return;
    }
    if (isTimeKey(key)) {
      const when = seoulLabel(text);
      const label = COLUMN_KO[key] ?? "시각";
      if (when) times.push(`${label} ${when}`);
      return;
    }
    if (MONEY.has(key)) {
      const formatted = money(text);
      if (formatted) rest.push(formatted);
      return;
    }
    if (key === "rating") {
      rest.push(`${text}점`);
      return;
    }
    if (key === "year") {
      rest.push(`${text}년`);
      return;
    }
    const label = COLUMN_KO[key];
    rest.push(label ? `${label} ${clip(text, 36)}` : clip(text, 36));
  };

  for (const key of table.list) pushMeta(key, plain(row[key]));
  if (!table.list.includes("created_at")) pushMeta("created_at", plain(row.created_at));

  const visible = [...times, ...rest, ...shorts].slice(0, 3);
  if (deletedAt) {
    const when = seoulLabel(deletedAt);
    if (when) visible.push(`삭제 ${when}`);
  }

  return {
    lead,
    meta: visible,
    pill: pillLabel && pillKey ? { label: pillLabel, tone: pillTone(pillKey, pillValue) } : null,
    deleted: Boolean(deletedAt),
  };
}

export function loadErrorCopy(error: { code?: string; message?: string } | null, scope: "list" | "item") {
  if (!error) return null;
  const code = error.code ?? "";
  const message = error.message ?? "";
  const missing = code === "PGRST205"
    || code === "42P01"
    || code === "PGRST204"
    || /schema cache|does not exist|could not find the table/i.test(message);
  if (missing) {
    return scope === "list"
      ? {
          title: "아직 연결되지 않은 목록입니다",
          body: "이 표는 아직 사이트에 없습니다. 연결되면 최근 50건이 여기에 나타나고, 지운 행도 흐리게 함께 보입니다.",
        }
      : {
          title: "아직 연결되지 않은 항목입니다",
          body: "이 표는 아직 사이트에 없습니다. 연결되면 여기서 내용을 보고 고칠 수 있습니다.",
        };
  }
  return scope === "list"
    ? { title: "목록을 불러오지 못했습니다", body: "잠시 뒤 다시 열어 주세요." }
    : { title: "항목을 불러오지 못했습니다", body: "잠시 뒤 다시 열어 주세요." };
}

export function calmSaveError(message: string) {
  if (/[가-힣]/.test(message)) return message;
  if (/schema cache|does not exist|could not find the table/i.test(message)) {
    return "이 표는 아직 사이트에 없습니다. 연결되면 다시 저장할 수 있습니다.";
  }
  return "저장하지 못했습니다. 값을 확인한 뒤 다시 시도해 주세요.";
}
