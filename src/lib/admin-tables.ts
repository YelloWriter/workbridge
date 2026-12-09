export type AdminField = {
  key: string;
  label: string;
  kind: "text" | "textarea" | "number" | "select" | "readonly";
  options?: { value: string; label: string }[];
  array?: boolean;
};

export type AdminTable = {
  key: string;
  label: string;
  group: string;
  pk: string[];
  list: string[];
  fields: AdminField[];
  softDelete: boolean;
  order: string;
};

const PROJECT_STATUS = [
  ["scheduled", "모집 예정"],
  ["recruiting", "모집 중"],
  ["closed", "모집 마감"],
  ["contract_pending", "계약 대기"],
  ["in_progress", "작업 중"],
  ["delivered", "완료 승인 대기"],
  ["completed", "완료"],
  ["cancelled", "취소"],
].map(([value, label]) => ({ value, label }));

const select = (key: string, label: string, options: { value: string; label: string }[]): AdminField => ({
  key, label, kind: "select", options,
});
const text = (key: string, label: string, kind: AdminField["kind"] = "text"): AdminField => ({ key, label, kind });

export const ADMIN_TABLES: AdminTable[] = [
  {
    key: "profiles", label: "회원", group: "회원", pk: ["id"], order: "created_at",
    list: ["name", "email", "role", "deleted_at"],
    softDelete: true,
    fields: [
      text("id", "아이디", "readonly"), text("email", "이메일", "readonly"),
      select("role", "역할", [
        { value: "", label: "비어 있음" },
        { value: "client", label: "의뢰인" },
        { value: "freelancer", label: "프리랜서" },
        { value: "admin", label: "관리자" },
      ]),
      text("name", "이름"), text("bio", "소개", "textarea"),
      text("company_name", "회사"), text("business_field", "업종"), text("website", "웹사이트"),
      text("category", "분야"), { key: "skills", label: "기술", kind: "text", array: true },
      text("career_years", "경력", "number"), text("hourly_rate", "시간당 금액", "number"),
      text("portfolio_url", "포트폴리오"),
    ],
  },
  {
    key: "profile_entries", label: "학력·자격·수상·작품", group: "회원", pk: ["id"], order: "created_at",
    list: ["user_id", "kind", "title", "year", "deleted_at"], softDelete: true,
    fields: [
      text("user_id", "회원", "readonly"),
      select("kind", "종류", [
        { value: "education", label: "학력" },
        { value: "certificate", label: "자격" },
        { value: "award", label: "수상" },
        { value: "portfolio", label: "작품" },
      ]),
      text("title", "제목"), text("detail", "내용", "textarea"), text("year", "연도", "number"),
    ],
  },
  {
    key: "projects", label: "프로젝트", group: "프로젝트", pk: ["id"], order: "created_at",
    list: ["title", "status", "budget", "client_id", "deleted_at"], softDelete: true,
    fields: [
      text("client_id", "의뢰인", "readonly"), text("title", "제목"), text("description", "설명", "textarea"),
      text("category", "분야"), { key: "skills", label: "기술", kind: "text", array: true },
      text("budget", "예산", "number"), select("status", "상태", PROJECT_STATUS),
      text("recruit_start_at", "모집 시작"), text("recruit_end_at", "모집 마감"),
    ],
  },
  {
    key: "bookmarks", label: "북마크", group: "프로젝트", pk: ["user_id", "project_id"], order: "created_at",
    list: ["user_id", "project_id", "created_at"], softDelete: false,
    fields: [text("user_id", "회원", "readonly"), text("project_id", "프로젝트", "readonly")],
  },
  {
    key: "saved_filters", label: "저장한 필터", group: "프로젝트", pk: ["id"], order: "created_at",
    list: ["user_id", "name", "query", "deleted_at"], softDelete: true,
    fields: [text("user_id", "회원", "readonly"), text("name", "이름"), text("query", "조건", "textarea")],
  },
  {
    key: "applications", label: "지원", group: "지원", pk: ["id"], order: "created_at",
    list: ["project_id", "freelancer_id", "status", "proposed_amount", "deleted_at"], softDelete: true,
    fields: [
      text("project_id", "프로젝트", "readonly"), text("freelancer_id", "프리랜서", "readonly"),
      text("cover_letter", "소개", "textarea"), text("proposed_amount", "제안 금액", "number"),
      text("proposed_days", "제안 일수", "number"),
      select("status", "상태", [
        { value: "pending", label: "검토중" },
        { value: "accepted", label: "수락" },
        { value: "rejected", label: "거절" },
      ]),
      select("reject_reason", "거절 이유", [
        { value: "", label: "없음" },
        { value: "manual", label: "직접 거절" },
        { value: "auto", label: "다른 지원자 수락" },
        { value: "closed", label: "모집 마감" },
        { value: "negotiation_failed", label: "금액 합의 결렬" },
      ]),
    ],
  },
  {
    key: "application_requests", label: "지원 요청", group: "지원", pk: ["id"], order: "created_at",
    list: ["project_id", "client_id", "freelancer_id", "deleted_at"], softDelete: true,
    fields: [
      text("project_id", "프로젝트", "readonly"), text("client_id", "의뢰인", "readonly"),
      text("freelancer_id", "프리랜서", "readonly"), text("message", "내용", "textarea"),
    ],
  },
  {
    key: "notifications", label: "알림", group: "알림", pk: ["id"], order: "created_at",
    list: ["user_id", "type", "title", "read_at", "deleted_at"], softDelete: true,
    fields: [
      text("user_id", "회원", "readonly"),
      select("type", "종류", [
        "application_submitted", "application_accepted", "application_auto_rejected", "application_rejected",
        "project_closed", "amount_proposed", "amount_agreed", "amount_declined", "contract_signed",
        "payment_completed", "delivery_requested", "delivery_approved", "review_requested",
      ].map((value) => ({ value, label: value }))),
      text("title", "제목"), text("body", "내용", "textarea"), text("link", "링크"), text("read_at", "읽은 시각"),
    ],
  },
  {
    key: "ai_estimates", label: "참고 견적", group: "계약", pk: ["id"], order: "created_at",
    list: ["project_id", "client_id", "total_amount", "deleted_at"], softDelete: true,
    fields: [
      text("project_id", "프로젝트", "readonly"), text("client_id", "의뢰인", "readonly"),
      text("items", "항목 JSON", "textarea"), text("total_amount", "총액", "number"),
    ],
  },
  {
    key: "contracts", label: "계약", group: "계약", pk: ["id"], order: "created_at",
    list: ["project_id", "status", "agreed_amount", "deleted_at"], softDelete: true,
    fields: [
      text("project_id", "프로젝트", "readonly"), text("client_id", "의뢰인", "readonly"),
      text("freelancer_id", "프리랜서", "readonly"), text("agreed_amount", "합의 금액", "number"),
      select("status", "상태", [
        { value: "negotiating", label: "금액 합의 중" },
        { value: "signing", label: "서명 중" },
        { value: "signed", label: "체결" },
        { value: "cancelled", label: "취소" },
      ]),
      text("start_date", "시작일"), text("end_date", "종료일"),
      text("client_signed_at", "의뢰인 서명"), text("freelancer_signed_at", "프리랜서 서명"),
      text("client_stamp_url", "의뢰인 도장"), text("freelancer_stamp_url", "프리랜서 도장"),
    ],
  },
  {
    key: "meetings", label: "미팅", group: "계약", pk: ["id"], order: "created_at",
    list: ["project_id", "status", "meet_at", "deleted_at"], softDelete: true,
    fields: [
      text("project_id", "프로젝트", "readonly"), text("client_id", "의뢰인", "readonly"),
      text("freelancer_id", "프리랜서", "readonly"),
      select("status", "상태", [
        { value: "scheduled", label: "미팅 예정" },
        { value: "discussing", label: "논의 중" },
        { value: "failed", label: "계약 불발" },
      ]),
      text("meet_at", "만날 시각"), text("note", "메모", "textarea"),
    ],
  },
  {
    key: "payments", label: "결제", group: "결제", pk: ["id"], order: "created_at",
    list: ["order_id", "amount", "status", "contract_id", "deleted_at"], softDelete: true,
    fields: [
      text("order_id", "주문 번호", "readonly"), text("contract_id", "계약", "readonly"),
      text("amount", "금액", "number"), text("fee_amount", "수수료", "readonly"),
      text("payout_amount", "정산", "readonly"),
      select("status", "상태", [
        { value: "ready", label: "결제 대기" },
        { value: "paid", label: "에스크로 보관" },
        { value: "paid_out", label: "정산 완료" },
        { value: "failed", label: "실패" },
        { value: "refunded", label: "환불" },
      ]),
      text("approved_at", "승인 시각"), text("paid_out_at", "정산 시각"),
    ],
  },
  {
    key: "payment_parts", label: "부분 정산", group: "결제", pk: ["id"], order: "created_at",
    list: ["payment_id", "amount", "note", "deleted_at"], softDelete: true,
    fields: [text("payment_id", "결제", "readonly"), text("amount", "금액", "number"), text("note", "메모")],
  },
  {
    key: "tax_invoice_requests", label: "세금계산서 신청", group: "결제", pk: ["id"], order: "created_at",
    list: ["business_name", "email", "payment_id", "deleted_at"], softDelete: true,
    fields: [
      text("payment_id", "결제", "readonly"), text("requester_id", "신청자", "readonly"),
      text("business_name", "사업자 이름"), text("email", "이메일"),
    ],
  },
  {
    key: "reviews", label: "리뷰", group: "결제", pk: ["id"], order: "created_at",
    list: ["contract_id", "rating", "reviewer_id", "reviewee_id", "deleted_at"], softDelete: true,
    fields: [
      text("contract_id", "계약", "readonly"), text("reviewer_id", "작성자", "readonly"),
      text("reviewee_id", "대상", "readonly"), text("rating", "별점", "number"),
      text("content", "내용", "textarea"), { key: "tags", label: "태그", kind: "text", array: true },
    ],
  },
  {
    key: "support_messages", label: "고객센터", group: "고객센터", pk: ["id"], order: "created_at",
    list: ["name", "email", "created_at", "deleted_at"], softDelete: true,
    fields: [text("user_id", "회원", "readonly"), text("name", "이름"), text("email", "이메일"), text("body", "내용", "textarea")],
  },
];

export function adminTable(key: string) {
  return ADMIN_TABLES.find((table) => table.key === key) ?? null;
}

export function rowId(table: AdminTable, row: Record<string, unknown>) {
  return table.pk.map((key) => String(row[key] ?? "")).join("~");
}

export function parseRowId(table: AdminTable, id: string) {
  const parts = id.split("~");
  if (parts.length !== table.pk.length || parts.some((part) => !part)) return null;
  return Object.fromEntries(table.pk.map((key, index) => [key, parts[index]]));
}
