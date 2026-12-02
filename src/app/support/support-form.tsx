"use client";

import { useActionState } from "react";
import { sendSupportMessage, type SupportState } from "@/app/support/actions";

export function SupportForm({ defaultName, defaultEmail }: { defaultName: string; defaultEmail: string }) {
  const [state, action, pending] = useActionState<SupportState, FormData>(sendSupportMessage, null);

  return (
    <form action={action} className="mt-8 max-w-xl space-y-4">
      <label className="block text-sm font-medium text-wb-ink">
        이름
        <input
          name="name"
          required
          maxLength={40}
          defaultValue={defaultName}
          className="mt-1 w-full rounded-lg border border-wb-line px-3 py-2"
        />
      </label>
      <label className="block text-sm font-medium text-wb-ink">
        이메일
        <input
          name="email"
          type="email"
          required
          maxLength={200}
          defaultValue={defaultEmail}
          autoComplete="email"
          className="mt-1 w-full rounded-lg border border-wb-line px-3 py-2"
        />
      </label>
      <label className="block text-sm font-medium text-wb-ink">
        문의 내용
        <textarea
          name="body"
          required
          maxLength={2000}
          rows={6}
          className="mt-1 w-full rounded-lg border border-wb-line px-3 py-2"
        />
      </label>
      {state?.message && (
        <p className={`rounded-lg px-3 py-2 text-sm ${state.ok ? "bg-teal-50 text-teal-900" : "bg-slate-100 text-slate-700"}`}>
          {state.message}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
      >
        {pending ? "보내는 중…" : "문의 남기기"}
      </button>
    </form>
  );
}
