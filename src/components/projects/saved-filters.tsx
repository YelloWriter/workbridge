"use client";

import { useActionState } from "react";
import type { FormState } from "./model";
import { inputClass, subButtonClass } from "./ui";

/** 지금 조건에 이름을 붙여 저장하는 작은 폼 (이슈 #59) */
export function SaveFilterForm({ action }: { action: (prev: FormState, form: FormData) => Promise<FormState> }) {
  const [state, formAction, pending] = useActionState(action, {} as FormState);
  return (
    <form action={formAction} className="flex flex-wrap items-end gap-2">
      <label className="block text-sm font-semibold">지금 조건 저장
        <input name="name" required maxLength={30} placeholder="필터 이름 (예: 웹 React)" className={inputClass} />
      </label>
      <button type="submit" disabled={pending} className={subButtonClass}>{pending ? "저장하고 있어요…" : "저장"}</button>
      {state.error && <p role="alert" className="w-full text-xs text-red-700">{state.error}</p>}
      {state.message && <p role="status" className="w-full text-xs text-teal-800">{state.message}</p>}
    </form>
  );
}
