import Link from "next/link";
import { Suspense } from "react";
import { requireMember, isSupabaseConfigured } from "@/components/applications/server";
import { Section, Notice, SetupNotice } from "@/components/applications/section";
import { dateTime } from "@/components/applications/model";
import { readAllNotifications, readNotification } from "./actions";
import { ReadAllButton } from "@/components/notifications/read-all-button";
import { NotificationLiveUpdates } from "@/components/notifications/notification-live-updates";
import { needsMyAction } from "@/components/notifications/attention";
import { ListRowsSkeleton } from "@/components/ui/skeleton";

const GROUPS = [
  { id: "all", label: "전체" },
  { id: "apply", label: "지원" },
  { id: "contract", label: "계약" },
  { id: "workspace", label: "체크포인트" },
  { id: "pay", label: "결제·완료" },
  { id: "review", label: "평가" },
] as const;

const GROUP_TYPES: Record<string, string[]> = {
  apply: ["application_submitted", "application_accepted", "application_auto_rejected", "application_rejected", "project_closed"],
  contract: ["amount_proposed", "amount_agreed", "amount_declined", "contract_signed", "extension_requested", "extension_decided", "deal_cancelled"],
  workspace: ["report_submitted", "report_confirmed", "deliverable_uploaded", "design_handed_off", "retention_expiring"],
  pay: ["payment_completed", "delivery_requested", "delivery_approved"],
  review: ["review_requested"],
};

const uuid = "[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}";

type Note = {
  id: string;
  title: string;
  body: string;
  link: string;
  read_at: string | null;
  created_at: string;
  type: string;
  event_key: string | null;
};

type NoteContext = { projectTitle?: string; projectStatus?: string; detail?: string };

export default function NotificationsPage(props: { searchParams: Promise<{ page?: string; error?: string; group?: string }> }) {
  return <Suspense fallback={<Section title="알림" description="새 소식을 확인하고 있습니다."><ListRowsSkeleton count={5} /></Section>}><NotificationsContent {...props} /></Suspense>;
}

async function NotificationsContent({ searchParams }: { searchParams: Promise<{ page?: string; error?: string; group?: string }> }) {
  if (!isSupabaseConfigured()) return <Section title="알림" description="지원과 프로젝트 소식을 확인하세요."><SetupNotice /></Section>;
  const query = await searchParams;
  const group = GROUP_TYPES[query.group ?? ""] ? query.group! : "all";
  const page = Math.min(100000, Math.max(1, Number.parseInt(query.page ?? "1", 10) || 1));
  const pageSize = 30;
  const { supabase, user } = await requireMember("/notifications");
  let list = supabase.from("notifications").select("id,title,body,link,read_at,created_at,type,event_key", { count: "exact" })
    .eq("user_id", user.id).is("deleted_at", null);
  let attention = supabase.from("notifications").select("id,title,body,link,read_at,created_at,type,event_key")
    .eq("user_id", user.id).is("read_at", null).is("deleted_at", null);
  if (group !== "all") {
    list = list.in("type", GROUP_TYPES[group]);
    attention = attention.in("type", GROUP_TYPES[group]);
  }
  const [{ data, error, count }, { count: unread, error: countError }, { data: attentionRows, error: attentionError }] = await Promise.all([
    list.order("created_at", { ascending: false }).order("id", { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1),
    supabase.from("notifications").select("id", { count: "exact", head: true }).eq("user_id", user.id).is("read_at", null).is("deleted_at", null),
    attention.order("created_at", { ascending: false }).limit(40),
  ]);
  if (error || countError || attentionError) throw new Error("알림을 불러오지 못했습니다.");
  const notes = (data ?? []) as Note[];
  const todoCandidates = ((attentionRows ?? []) as Note[]).filter(needsMyAction);
  const context = await loadContext(supabase, [...notes, ...todoCandidates]);
  // 프로젝트가 이미 끝났거나 취소됐으면 "지금 할 일"에서 뺀다. 리뷰 요청은 프로젝트가 끝난 뒤에 하는 일이라 남긴다.
  const stillMine = (note: Note) => needsMyAction(note) && !isFinished(note, context.get(note.id));
  const todo = todoCandidates.filter(stillMine);

  return <Section title="알림" description="제목만 봐도 어느 프로젝트의 일인지 알 수 있습니다. 알림을 누르면 그 자리에서 내용이 펼쳐지고, 이동 버튼으로 관련 화면으로 갑니다.">
    <NotificationLiveUpdates userId={user.id} initialCount={unread ?? 0} />
    <nav className="mb-4 flex flex-wrap gap-2 text-sm">
      {GROUPS.map((item) => (
        <Link key={item.id} href={item.id === "all" ? "/notifications" : `/notifications?group=${item.id}`} className={`rounded-full border px-3 py-1 ${group === item.id ? "border-teal-800 bg-teal-800 text-white" : "border-slate-300 text-slate-700"}`}>{item.label}</Link>
      ))}
    </nav>
    <div className="mb-6 flex items-center justify-between gap-4"><p className="text-sm text-slate-600">안 읽은 알림 {unread ?? 0}개</p>
      <form action={readAllNotifications}><ReadAllButton /></form>
    </div>
    {query.error && <div className="mb-4"><Notice>알림을 읽음 처리하지 못했습니다. 다시 시도해 주세요.</Notice></div>}
    {todo.length > 0 && (
      <section aria-label="지금 할 일" className="mb-8 rounded-xl border border-teal-300 bg-teal-50 p-4 sm:p-5">
        <h2 className="text-lg font-bold text-teal-950">지금 할 일</h2>
        <p className="mt-1 text-sm leading-6 text-teal-900">아직 읽지 않았고, 지금 내가 이어서 할 일이 있는 알림입니다. 누르지 않아도 제목으로 상황을 알 수 있습니다.</p>
        <ul className="mt-4 divide-y divide-teal-200 overflow-hidden rounded-xl border border-teal-200 bg-white">
          {todo.map((note) => <NotificationRow key={note.id} note={note} context={context.get(note.id)} emphasize />)}
        </ul>
      </section>
    )}
    {!notes.length ? <Notice>표시할 알림이 없습니다.</Notice> : (
      <section aria-label="알림 목록">
        <h2 className="mb-3 text-lg font-bold">전체 알림</h2>
        <ul className="divide-y divide-slate-200 overflow-hidden rounded-xl border border-slate-200">
          {notes.map((note) => <NotificationRow key={note.id} note={note} context={context.get(note.id)} emphasize={stillMine(note) && !note.read_at} />)}
        </ul>
      </section>
    )}
    <nav aria-label="알림 페이지" className="mt-6 flex justify-between text-sm text-teal-800">
      {page > 1 ? <Link href={`/notifications?group=${group}&page=${page - 1}`}>이전</Link> : <span />}
      {page * pageSize < (count ?? 0) && <Link href={`/notifications?group=${group}&page=${page + 1}`}>다음</Link>}
    </nav>
  </Section>;
}

function isFinished(note: Note, context?: NoteContext) {
  if (context?.projectStatus !== "completed" && context?.projectStatus !== "cancelled") return false;
  return note.type !== "review_requested";
}

function notificationHeadline(title: string, projectTitle?: string) {
  const name = projectTitle?.trim();
  if (!name) return title;
  // 0308처럼 저장된 제목에 프로젝트 이름이 이미 있으면 앞에 다시 붙이지 않는다.
  if (title.includes(name)) return title;
  return `${name} · ${title}`;
}

function NotificationRow({ note, context, emphasize }: { note: Note; context?: NoteContext; emphasize?: boolean }) {
  const headline = notificationHeadline(note.title, context?.projectTitle);
  return (
    <li className={note.read_at ? "bg-background" : "bg-teal-50/70"}>
      <details>
        <summary className="cursor-pointer list-none p-5 focus-visible:outline-2 focus-visible:outline-teal-700 [&::-webkit-details-marker]:hidden">
          <span className="flex items-start justify-between gap-4">
            <span className="font-semibold">{headline}</span>
            <span className="flex shrink-0 items-center gap-2">
              {emphasize && <span className="rounded-full bg-teal-800 px-2 py-0.5 text-xs font-semibold text-white">할 일</span>}
              {!note.read_at && <span className="text-xs font-semibold text-teal-800">안 읽음</span>}
            </span>
          </span>
          <span className="mt-2 block truncate text-sm leading-6 text-slate-600">{note.body}</span>
          <time dateTime={note.created_at} className="mt-3 block text-xs text-slate-500">{dateTime(note.created_at)}</time>
        </summary>
        <div className="border-t border-slate-100 px-5 pb-5">
          <p className="pt-4 whitespace-pre-wrap text-sm leading-7 text-slate-700">{note.body}</p>
          {context?.detail && <p className="mt-3 text-sm font-medium leading-6 text-slate-900">{context.detail}</p>}
          <form action={readNotification} className="mt-4">
            <input type="hidden" name="notification_id" value={note.id} />
            <button className="inline-flex items-center justify-center rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white hover:bg-teal-900">이동</button>
          </form>
        </div>
      </details>
    </li>
  );
}

async function loadContext(supabase: Awaited<ReturnType<typeof requireMember>>["supabase"], notes: Note[]) {
  // 이동 주소가 결제 내역 목록(/payments/history)인 알림은 주소에 프로젝트 정보가 없다.
  // 알림을 만들 때 event_key 끝에 결제 번호를 넣어 두었으므로 결제 → 계약으로 따라가 프로젝트를 찾는다.
  const paymentIdOf = new Map<string, string>();
  for (const note of notes) {
    const match = note.link === "/payments/history" ? note.event_key?.match(new RegExp(`:(${uuid})$`, "i")) : null;
    if (match) paymentIdOf.set(note.id, match[1]);
  }
  const paymentIds = unique([...paymentIdOf.values()]);
  const { data: paymentRows } = paymentIds.length
    ? await supabase.from("payments").select("id, contract_id").in("id", paymentIds).is("deleted_at", null)
    : { data: [] as { id: string; contract_id: string }[] };
  const contractOfPayment = new Map((paymentRows ?? []).map((row) => [row.id, row.contract_id]));
  const parsed = notes.map((note) => {
    const found = classifyLink(note.link);
    const contractId = contractOfPayment.get(paymentIdOf.get(note.id) ?? "");
    return { id: note.id, ...found, ...(contractId ? { contractId } : {}) };
  });
  const applicationIds = unique(parsed.flatMap((item) => item.applicationId ? [item.applicationId] : []));
  const contractIds = unique(parsed.flatMap((item) => item.contractId ? [item.contractId] : []));
  const [{ data: applications }, { data: contracts }] = await Promise.all([
    applicationIds.length
      ? supabase.from("applications").select("id, project_id, freelancer_id, proposed_amount, proposed_days").in("id", applicationIds).is("deleted_at", null)
      : Promise.resolve({ data: [] as ApplicationRow[], error: null }),
    contractIds.length
      ? supabase.from("contracts").select("id, project_id, client_id, freelancer_id, agreed_amount").in("id", contractIds).is("deleted_at", null)
      : Promise.resolve({ data: [] as ContractRow[], error: null }),
  ]);
  const applicationRows = applications ?? [];
  const contractRows = contracts ?? [];
  const projectIds = unique([
    ...parsed.flatMap((item) => item.projectId ? [item.projectId] : []),
    ...applicationRows.map((row) => row.project_id),
    ...contractRows.map((row) => row.project_id),
  ]);
  const personIds = unique([
    ...applicationRows.map((row) => row.freelancer_id),
    ...contractRows.flatMap((row) => [row.client_id, row.freelancer_id]),
  ]);
  const [{ data: projects }, { data: people }] = await Promise.all([
    projectIds.length ? supabase.from("projects").select("id, title, status").in("id", projectIds) : Promise.resolve({ data: [] as { id: string; title: string; status: string }[] }),
    personIds.length ? supabase.from("profiles").select("id, name, company_name").in("id", personIds) : Promise.resolve({ data: [] as PersonRow[] }),
  ]);
  const titleOf = new Map((projects ?? []).map((project) => [project.id, project.title]));
  const statusOf = new Map((projects ?? []).map((project) => [project.id, project.status]));
  const nameOf = new Map((people ?? []).map((person) => [person.id, person.company_name?.trim() || person.name?.trim() || ""]));
  const applicationOf = new Map(applicationRows.map((row) => [row.id, row]));
  const contractOf = new Map(contractRows.map((row) => [row.id, row]));
  const result = new Map<string, NoteContext>();
  for (const item of parsed) {
    if (item.applicationId) {
      const application = applicationOf.get(item.applicationId);
      if (!application) continue;
      const who = nameOf.get(application.freelancer_id);
      result.set(item.id, {
        projectTitle: titleOf.get(application.project_id),
        projectStatus: statusOf.get(application.project_id),
        detail: [who ? `지원자 ${who}` : null, `제안 금액 ${won(application.proposed_amount)}`, `예상 기간 ${application.proposed_days}일`].filter(Boolean).join(" · "),
      });
    } else if (item.contractId) {
      const contract = contractOf.get(item.contractId);
      if (!contract) continue;
      const client = nameOf.get(contract.client_id);
      const freelancer = nameOf.get(contract.freelancer_id);
      result.set(item.id, {
        projectTitle: titleOf.get(contract.project_id),
        projectStatus: statusOf.get(contract.project_id),
        detail: [client ? `창업가 ${client}` : null, freelancer ? `빌더 ${freelancer}` : null, `합의 금액 ${won(contract.agreed_amount)}`].filter(Boolean).join(" · "),
      });
    } else if (item.projectId) {
      const title = titleOf.get(item.projectId);
      if (title) result.set(item.id, { projectTitle: title, projectStatus: statusOf.get(item.projectId) });
    }
  }
  return result;
}

type ApplicationRow = { id: string; project_id: string; freelancer_id: string; proposed_amount: number; proposed_days: number };
type ContractRow = { id: string; project_id: string; client_id: string; freelancer_id: string; agreed_amount: number };
type PersonRow = { id: string; name: string | null; company_name: string | null };

function classifyLink(link: string) {
  const application = link.match(new RegExp(`application-(${uuid})`, "i"));
  if (application) return { applicationId: application[1] };
  const project = link.match(new RegExp(`^/projects/(${uuid})`, "i"));
  if (project) return { projectId: project[1] };
  const contract = link.match(new RegExp(`^/contracts/(${uuid})`, "i"));
  if (contract) return { contractId: contract[1] };
  const payment = link.match(new RegExp(`^/payments/(${uuid})`, "i"));
  if (payment) return { contractId: payment[1] };
  const review = link.match(new RegExp(`^/reviews/new/(${uuid})`, "i"));
  if (review) return { contractId: review[1] };
  return {};
}

function unique(values: string[]) {
  return [...new Set(values)];
}

function won(amount: number) {
  return `${Number(amount).toLocaleString("ko-KR")}원`;
}
