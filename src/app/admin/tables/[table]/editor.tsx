"use client";

import { useActionState } from "react";
import { saveAdminRow, type AdminState } from "@/app/admin/actions";
import type { AdminField } from "@/lib/admin-tables";

export function AdminEditor({
  table, id, fields, values,
}: {
  table: string;
  id: string;
  fields: AdminField[];
  values: Record<string, string>;
}) {
  const [state, action, pending] = useActionState<AdminState, FormData>(saveAdminRow, {});
  return (
    <form action={action} className="mt-6 max-w-2xl space-y-4">
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      {fields.map((field) => (
        <label key={field.key} className="block text-sm">
          {field.label}
          {field.kind === "textarea" ? (
            <textarea name={field.key} defaultValue={values[field.key] ?? ""} rows={5} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" />
          ) : field.kind === "select" ? (
            <select name={field.key} defaultValue={values[field.key] ?? ""} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2">
              {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
            </select>
          ) : (
            <input name={field.key} defaultValue={values[field.key] ?? ""} readOnly={field.kind === "readonly"} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 read-only:bg-slate-50" />
          )}
        </label>
      ))}
      {state.message && <p className={`text-sm ${state.ok ? "text-teal-800" : "text-red-700"}`}>{state.message}</p>}
      <button type="submit" disabled={pending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60">
        {pending ? "저장 중…" : "저장"}
      </button>
    </form>
  );
}
