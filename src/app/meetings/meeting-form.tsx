"use client";

import { useActionState } from "react";
import { saveMeeting, type MeetingState } from "./actions";

const STATUSES = [
  { value: "scheduled", label: "미팅 예정" },
  { value: "discussing", label: "논의 중" },
  { value: "failed", label: "계약 불발" },
];

export function MeetingForm({
  applications,
}: {
  applications: { id: string; label: string }[];
}) {
  const [state, action, pending] = useActionState<MeetingState, FormData>(saveMeeting, {});
  return (
    <form action={action} className="mt-8 max-w-xl space-y-4 rounded-2xl border border-slate-200 p-5">
      <h2 className="text-lg font-semibold">만날 약속 적기</h2>
      <label className="block text-sm">
        수락된 지원
        <select name="application_id" required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2">
          <option value="">선택</option>
          {applications.map((item) => (
            <option key={item.id} value={item.id}>{item.label}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        상태
        <select name="status" required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2">
          {STATUSES.map((item) => (
            <option key={item.value} value={item.value}>{item.label}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm">
        만날 시각
        <input name="meet_at" type="datetime-local" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>
      <label className="block text-sm">
        메모
        <textarea name="note" maxLength={500} rows={3} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
      </label>
      {state.message && (
        <p className={`text-sm ${state.ok ? "text-teal-800" : "text-red-700"}`}>{state.message}</p>
      )}
      <button type="submit" disabled={pending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60">
        {pending ? "저장 중…" : "저장"}
      </button>
    </form>
  );
}
