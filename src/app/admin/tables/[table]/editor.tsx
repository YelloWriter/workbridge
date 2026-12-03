"use client";

import { useActionState } from "react";
import { saveAdminRow, type AdminState } from "@/app/admin/actions";
import type { AdminField } from "@/lib/admin-tables";
import { isTimeKey, seoulLabel } from "../../view";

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
    <form action={action} className="wb-admin-form">
      <input type="hidden" name="table" value={table} />
      <input type="hidden" name="id" value={id} />
      {fields.map((field) => {
        const when = isTimeKey(field.key) ? seoulLabel(values[field.key] ?? "") : "";
        return (
          <label key={field.key} className="wb-admin-field">
            {field.label}
            {field.kind === "textarea" ? (
              <textarea
                name={field.key}
                defaultValue={values[field.key] ?? ""}
                rows={field.key === "items" ? 8 : 5}
                className={field.key === "items" ? "is-code" : undefined}
              />
            ) : field.kind === "select" ? (
              <select name={field.key} defaultValue={values[field.key] ?? ""}>
                {field.options?.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
              </select>
            ) : (
              <input name={field.key} defaultValue={values[field.key] ?? ""} readOnly={field.kind === "readonly"} />
            )}
            {when ? <span className="wb-admin-hint">서울 시각 {when}</span> : null}
          </label>
        );
      })}
      {state.message && <p className={state.ok ? "wb-admin-msg is-ok" : "wb-admin-msg is-bad"}>{state.message}</p>}
      <button type="submit" disabled={pending} className="wb-admin-btn">
        {pending ? "저장 중…" : "저장"}
      </button>
    </form>
  );
}
