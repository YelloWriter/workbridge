"use client";

import { useActionState, useState, useTransition } from "react";
import { CheckCircle2, Clock, Download, ExternalLink, FileUp, Maximize2, Send } from "lucide-react";
import { DetailModal } from "@/components/ui/detail-modal";
import { createClient } from "@/lib/supabase/client";
import {
  decideReportAction,
  handoffDesignAction,
  registerDeliverableAction,
  submitReportAction,
  toggleChecklistAction,
  type WorkspaceActionState,
} from "@/app/contracts/[id]/workspace/actions";

export type ReportItem = {
  id: string;
  title: string;
  summary: string;
  decision_prompt: string | null;
  status: "pending_confirm" | "confirmed" | "revision_requested";
  client_feedback: string | null;
  confirmed_at: string | null;
  media_expired_at: string | null;
  created_at: string;
  signedImages: string[];
};

export type ChecklistItem = {
  id: string;
  label: string;
  category: string;
  freelancer_checked_at: string | null;
  client_checked_at: string | null;
};

export type DeliverableItem = {
  id: string;
  file_name: string;
  byte_size: number;
  note: string | null;
  handoff_url: string | null;
  expired_at: string | null;
  created_at: string;
  downloadUrl: string | null;
};

function fmtDate(value: string) {
  return new Intl.DateTimeFormat("ko-KR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Seoul",
  }).format(new Date(value));
}

export function RetentionBanner({
  contractId,
  ended,
  logDaysLeft,
  deliverableDaysLeft,
}: {
  contractId: string;
  ended: boolean;
  logDaysLeft: number | null;
  deliverableDaysLeft: number | null;
}) {
  const logExpired = ended && logDaysLeft !== null && logDaysLeft <= 0;
  return (
    <section className="rounded-2xl border border-amber-200 bg-amber-50/70 p-5 text-sm text-slate-800">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="font-semibold text-amber-950">
            {ended ? "출시 축하해요! 백업 기한을 확인해 주세요." : "작업 완료 후 파일 보관 정책 안내"}
          </p>
          <p className="text-xs leading-5 text-amber-900">
            작업 로그는 완료 후 <strong>7일</strong>, 최종 작업물은 <strong>30일</strong> 안에 꼭 백업해 주세요. 기한이 지나면 서버에서 깔끔하게 정리돼요.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {logExpired ? (
            <span className="rounded-lg bg-slate-200 px-3 py-2 text-xs font-medium text-slate-600">
              작업 로그 보관(7일) 만료
            </span>
          ) : (
            <a
              href={`/api/contracts/${contractId}/logs?format=md`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <Download size={14} aria-hidden="true" />
              작업 로그 다운로드
              {ended && logDaysLeft !== null ? ` (D-${logDaysLeft})` : ""}
            </a>
          )}
          {ended && deliverableDaysLeft !== null && (
            <span className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs font-semibold text-amber-900">
              <Clock size={13} aria-hidden="true" />
              {deliverableDaysLeft > 0 ? `작업물 보관 D-${deliverableDaysLeft}` : "작업물 보관(30일) 만료"}
            </span>
          )}
        </div>
      </div>
    </section>
  );
}

export function ReportForm({ contractId }: { contractId: string }) {
  const [state, action, pending] = useActionState<WorkspaceActionState, FormData>(
    submitReportAction.bind(null, contractId),
    {}
  );
  const [uploadedPaths, setUploadedPaths] = useState<string[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  async function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploadError(null);
    setUploading(true);
    try {
      const supabase = createClient();
      const next: string[] = [...uploadedPaths];
      for (const file of Array.from(files).slice(0, 3 - next.length)) {
        if (file.size > 5 * 1024 * 1024) {
          setUploadError("이미지는 장당 5MB 이하만 올릴 수 있어요.");
          continue;
        }
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${contractId}/${Date.now()}-${safeName}`;
        const { error } = await supabase.storage.from("work-reports").upload(path, file, { upsert: false });
        if (error) {
          setUploadError("이미지 업로드에 실패했어요. 잠시 뒤 다시 시도해 주세요.");
        } else {
          next.push(path);
        }
      }
      setUploadedPaths(next.slice(0, 3));
    } finally {
      setUploading(false);
    }
  }

  return (
    <form action={action} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">새 진행 보고 올리기 (빌더)</h2>
      <input type="hidden" name="attachment_paths" value={JSON.stringify(uploadedPaths)} />
      <label className="block text-sm font-medium text-slate-800">
        보고 제목
        <input
          name="title"
          required
          minLength={2}
          maxLength={100}
          placeholder="예: 1차 홈 화면 시안 완료 · 컬러 2안 확인 요청"
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </label>
      <label className="block text-sm font-medium text-slate-800">
        진행 요약
        <textarea
          name="summary"
          required
          minLength={10}
          maxLength={3000}
          rows={4}
          placeholder="이번 단계에서 완성한 내용과 창업가가 확인해야 할 포인트를 적어 주세요."
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </label>
      <label className="block text-sm font-medium text-slate-800">
        확인 요청 / 선택지 <span className="text-xs font-normal text-slate-500">(선택)</span>
        <input
          name="decision_prompt"
          maxLength={1000}
          placeholder="예: 시안 A(민트)와 시안 B(다크) 중 어느 방향으로 개발할까요?"
          className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </label>
      <div>
        <label className="block text-sm font-medium text-slate-800">
          화면 캡처 첨부 <span className="text-xs font-normal text-slate-500">(최대 3장, 장당 5MB 이하)</span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            multiple
            disabled={uploading || uploadedPaths.length >= 3}
            onChange={(e) => void onFiles(e.target.files)}
            className="mt-1.5 block w-full text-xs text-slate-600"
          />
        </label>
        {uploadedPaths.length > 0 && (
          <p className="mt-1 text-xs text-teal-800">첨부 완료: {uploadedPaths.length}장</p>
        )}
        {uploadError && <p className="mt-1 text-xs text-red-700">{uploadError}</p>}
      </div>
      {state.error && <p role="alert" className="text-sm text-red-700">{state.error}</p>}
      {state.success && <p className="text-sm text-teal-800">{state.success}</p>}
      <button
        type="submit"
        disabled={pending || uploading}
        className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
      >
        <Send size={14} aria-hidden="true" />
        {pending ? "보고를 올리고 있어요…" : "진행 보고 올리기"}
      </button>
    </form>
  );
}

function ReportDecisionControls({ contractId, reportId }: { contractId: string; reportId: string }) {
  const [confirmState, confirmAction, confirming] = useActionState<WorkspaceActionState, FormData>(
    decideReportAction.bind(null, contractId, reportId, true),
    {}
  );
  const [reviseState, reviseAction, revising] = useActionState<WorkspaceActionState, FormData>(
    decideReportAction.bind(null, contractId, reportId, false),
    {}
  );
  const [feedback, setFeedback] = useState("");
  const busy = confirming || revising;

  return (
    <div className="mt-4 space-y-3 border-t border-slate-100 pt-4">
      <textarea
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        maxLength={1000}
        rows={2}
        placeholder="확인 메모나 수정이 필요한 부분만 짧게 적어 주세요 (선택)"
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs"
      />
      <div className="flex flex-wrap gap-2">
        <form action={confirmAction}>
          <input type="hidden" name="feedback" value={feedback} />
          <button
            type="submit"
            disabled={busy}
            className="inline-flex items-center gap-1.5 rounded-lg bg-teal-800 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
          >
            <CheckCircle2 size={14} aria-hidden="true" />
            {confirming ? "확정 중…" : "좋아요, 이대로 진행할게요"}
          </button>
        </form>
        <form action={reviseAction}>
          <input type="hidden" name="feedback" value={feedback} />
          <button
            type="submit"
            disabled={busy}
            className="rounded-full border border-wb-line bg-white px-4 py-2 text-xs font-semibold text-wb-ink hover:bg-wb-cream disabled:opacity-60"
          >
            {revising ? "전달 중…" : "이 부분만 살짝 바꿔주세요"}
          </button>
        </form>
      </div>
      {(confirmState.error || reviseState.error) && (
        <p role="alert" className="text-xs text-red-700">{confirmState.error ?? reviseState.error}</p>
      )}
    </div>
  );
}

export function ReportTimeline({
  contractId,
  reports,
  isClient,
}: {
  contractId: string;
  reports: ReportItem[];
  isClient: boolean;
}) {
  const [selected, setSelected] = useState<ReportItem | null>(null);

  if (reports.length === 0) {
    return (
      <p className="wb-surface p-6 text-sm text-wb-muted">
        아직 올라온 진행 보고가 없어요. 빌더가 첫 번째 체크포인트를 올리면 여기서 바로 확인할 수 있어요.
      </p>
    );
  }
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2">
        {reports.map((report) => (
          <article key={report.id} className="wb-card-interactive flex flex-col justify-between p-5">
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-medium text-wb-muted">{fmtDate(report.created_at)}</span>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    report.status === "confirmed"
                      ? "bg-emerald-50 text-emerald-800"
                      : report.status === "revision_requested"
                        ? "bg-amber-50 text-amber-800"
                        : "bg-[#fff4f1] text-wb-coral"
                  }`}
                >
                  {report.status === "confirmed"
                    ? "방향 확정됨 ✓"
                    : report.status === "revision_requested"
                      ? "보완 요청됨"
                      : "창업가 확인 대기"}
                </span>
              </div>
              <h3 className="mt-2.5 text-base font-bold text-wb-ink">{report.title}</h3>
              <p className="mt-1.5 line-clamp-3 text-xs leading-5 text-wb-muted">{report.summary}</p>
              {report.signedImages.length > 0 && !report.media_expired_at && (
                <p className="mt-2 text-[11px] font-semibold text-wb-coral">
                  첨부 캡처 {report.signedImages.length}장 포함
                </p>
              )}
            </div>

            <div className="mt-4 flex items-center justify-between gap-2 border-t border-wb-line pt-3">
              <span className="text-[11px] text-wb-muted">
                {report.client_feedback ? "피드백 기록됨" : report.decision_prompt ? "확인 질문 있음" : "진행 체크포인트"}
              </span>
              <button
                type="button"
                onClick={() => setSelected(report)}
                className="inline-flex items-center gap-1 rounded-full bg-wb-cream px-3 py-1.5 text-xs font-semibold text-wb-ink transition hover:bg-wb-coral hover:text-white"
              >
                {isClient && report.status === "pending_confirm" ? "확인 · 확정하기" : "상세 보기"}
                <Maximize2 size={12} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>

      <DetailModal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.title ?? ""}
        subtitle={selected ? fmtDate(selected.created_at) : undefined}
        badge={
          selected && (
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                selected.status === "confirmed"
                  ? "bg-emerald-50 text-emerald-800"
                  : selected.status === "revision_requested"
                    ? "bg-amber-50 text-amber-800"
                    : "bg-[#fff4f1] text-wb-coral"
              }`}
            >
              {selected.status === "confirmed"
                ? `방향 확정됨 · ${selected.confirmed_at ? fmtDate(selected.confirmed_at) : ""}`
                : selected.status === "revision_requested"
                  ? "보완 요청됨"
                  : "창업가 확인 대기"}
            </span>
          )
        }
      >
        {selected && (
          <div className="space-y-4">
            <div className="wb-card p-4">
              <p className="whitespace-pre-wrap text-sm leading-6 text-wb-ink">{selected.summary}</p>
            </div>
            {selected.decision_prompt && (
              <p className="wb-surface p-3.5 text-xs text-wb-ink">
                <strong>확인 요청:</strong> {selected.decision_prompt}
              </p>
            )}
            {selected.media_expired_at ? (
              <p className="text-xs text-wb-muted">보관 기간(7일)이 지나 첨부 이미지가 서버에서 정리되었어요.</p>
            ) : (
              selected.signedImages.length > 0 && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {selected.signedImages.map((src, idx) => (
                    <a key={idx} href={src} target="_blank" rel="noreferrer" className="block overflow-hidden rounded-xl border border-wb-line">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={src} alt={`진행 보고 첨부 ${idx + 1}`} className="h-44 w-full object-cover" />
                    </a>
                  ))}
                </div>
              )
            )}
            {selected.client_feedback && (
              <p className="rounded-2xl border border-[#f8cbc0] bg-[#fff4f1] p-3.5 text-xs text-wb-ink">
                <strong>창업가 피드백:</strong> {selected.client_feedback}
              </p>
            )}
            {isClient && selected.status === "pending_confirm" && (
              <ReportDecisionControls contractId={contractId} reportId={selected.id} />
            )}
          </div>
        )}
      </DetailModal>
    </>
  );
}

export function LaunchChecklist({
  contractId,
  items,
  isClient,
}: {
  contractId: string;
  items: ChecklistItem[];
  isClient: boolean;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">출시 전 체크리스트</h2>
      <p className="mt-1 text-xs text-slate-600">
        코드를 몰라도 괜찮아요. 아래 항목을 하나씩 확인한 뒤 완료 승인하면 안전하게 정산돼요.
      </p>
      {error && <p className="mt-2 text-xs text-red-700">{error}</p>}
      <ul className="mt-4 space-y-2.5">
        {items.map((item) => {
          const myChecked = isClient ? Boolean(item.client_checked_at) : Boolean(item.freelancer_checked_at);
          return (
            <li key={item.id} className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 text-sm">
              <label className="flex cursor-pointer items-start gap-2.5">
                <input
                  type="checkbox"
                  checked={myChecked}
                  disabled={pending}
                  onChange={() => {
                    setError(null);
                    startTransition(async () => {
                      const res = await toggleChecklistAction(contractId, item.id);
                      if (res.error) setError(res.error);
                    });
                  }}
                  className="mt-1"
                />
                <span className={myChecked ? "text-slate-500 line-through" : "text-slate-900"}>{item.label}</span>
              </label>
              <span className="shrink-0 text-xs text-slate-500">
                빌더 {item.freelancer_checked_at ? "✓" : "·"} / 창업가 {item.client_checked_at ? "✓" : "·"}
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function DeliverableBox({
  contractId,
  deliverables,
  canUpload,
}: {
  contractId: string;
  deliverables: DeliverableItem[];
  canUpload: boolean;
}) {
  const [uploading, setUploading] = useState(false);
  const [note, setNote] = useState("");
  const [handoffUrl, setHandoffUrl] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  async function onUpload(file: File | null) {
    if (!file) return;
    setMsg(null);
    if (file.size > 100 * 1024 * 1024) {
      setMsg("작업물은 100MB 이하만 올릴 수 있어요.");
      return;
    }
    setUploading(true);
    try {
      const supabase = createClient();
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${contractId}/${Date.now()}-${safeName}`;
      const { error } = await supabase.storage.from("work-deliverables").upload(path, file, { upsert: false });
      if (error) {
        setMsg("파일 업로드에 실패했어요.");
        return;
      }
      const res = await registerDeliverableAction(contractId, {
        fileName: file.name,
        storagePath: path,
        byteSize: file.size,
        note: note.trim() || undefined,
        handoffUrl: handoffUrl.trim() || undefined,
      });
      if (res.error) setMsg(res.error);
      else {
        setMsg("최종 작업물을 업로드했어요!");
        setNote("");
        setHandoffUrl("");
      }
    } finally {
      setUploading(false);
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      <h2 className="text-base font-semibold text-slate-900">최종 작업물 보관함 (완료 후 30일 보관)</h2>
      {canUpload && (
        <div className="mt-4 space-y-3 rounded-xl border border-dashed border-slate-300 bg-slate-50/70 p-4">
          <input
            value={handoffUrl}
            onChange={(e) => setHandoffUrl(e.target.value)}
            placeholder="Figma / GitHub / 배포 미리보기 링크 (선택)"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="작업물 메모 (예: 최종 시안 ZIP + 가이드 PDF)"
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
          />
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-slate-900 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800">
            <FileUp size={14} aria-hidden="true" />
            {uploading ? "업로드 중…" : "작업물 파일 올리기 (최대 100MB)"}
            <input
              type="file"
              disabled={uploading}
              onChange={(e) => void onUpload(e.target.files?.[0] ?? null)}
              className="sr-only"
            />
          </label>
          {msg && <p className="text-xs text-teal-800">{msg}</p>}
        </div>
      )}

      {deliverables.length === 0 ? (
        <p className="mt-4 text-xs text-slate-500">아직 업로드된 최종 작업물이 없어요.</p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {deliverables.map((item) => (
            <li key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-4 text-sm">
              <div>
                <p className="font-semibold text-slate-900">{item.file_name}</p>
                <p className="text-xs text-slate-500">
                  {(item.byte_size / 1024 / 1024).toFixed(2)}MB · {fmtDate(item.created_at)}
                </p>
                {item.note && <p className="mt-1 text-xs text-slate-600">{item.note}</p>}
                {item.handoff_url && (
                  <a href={item.handoff_url} target="_blank" rel="noreferrer" className="mt-1 inline-flex items-center gap-1 text-xs font-medium text-teal-800 underline">
                    참고 링크 열기 <ExternalLink size={12} aria-hidden="true" />
                  </a>
                )}
              </div>
              {item.expired_at || !item.downloadUrl ? (
                <span className="text-xs text-slate-400">보관 기간(30일)이 지나 파일이 안전하게 삭제되었어요.</span>
              ) : (
                <a
                  href={item.downloadUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-50"
                >
                  <Download size={13} aria-hidden="true" /> 다운로드
                </a>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export function DesignHandoffForm({
  contractId,
  defaultUrl,
}: {
  contractId: string;
  defaultUrl?: string;
}) {
  const [state, action, pending] = useActionState<WorkspaceActionState, FormData>(
    handoffDesignAction.bind(null, contractId),
    {}
  );
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (
          !window.confirm(
            "이 디자인을 최종 확정할까요? 디자이너 정산이 완료되고, 확정된 디자인이 개발자 빌더의 체크포인트 보드로 바로 전달돼요."
          )
        ) {
          e.preventDefault();
        }
      }}
      className="space-y-3 rounded-2xl border border-teal-200 bg-teal-50/50 p-5"
    >
      <p className="text-sm font-semibold text-teal-950">2-빌더 릴레이 · 디자인 확정 및 개발자 전달</p>
      <p className="text-xs text-teal-900">
        디자이너 빌더의 결과물을 확인했다면 확정 시안 링크(Figma 등)를 적어 개발자 빌더에게 바로 넘겨주세요.
      </p>
      <input
        name="handoff_url"
        type="url"
        required
        defaultValue={defaultUrl ?? ""}
        placeholder="확정 디자인 링크 (예: https://www.figma.com/file/...)"
        className="w-full rounded-lg border border-teal-300 bg-white px-3 py-2 text-xs"
      />
      <input
        name="handoff_note"
        maxLength={2000}
        placeholder="개발자 빌더에게 전할 전달 메모 (선택)"
        className="w-full rounded-lg border border-teal-300 bg-white px-3 py-2 text-xs"
      />
      {state.error && <p role="alert" className="text-xs text-red-700">{state.error}</p>}
      {state.success && <p className="text-xs font-semibold text-teal-900">{state.success}</p>}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-teal-800 px-5 py-2.5 text-xs font-semibold text-white hover:bg-teal-900 disabled:opacity-60"
      >
        {pending ? "전달하고 있어요…" : "디자인 확정하고 개발자에게 전달"}
      </button>
    </form>
  );
}
