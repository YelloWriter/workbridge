"use client";

import Link from "next/link";
import { useActionState } from "react";
import { updatePassword, type AuthState } from "@/app/(auth)/actions";

export default function ResetPasswordPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(updatePassword, null);

  return (
    <section className="mx-auto w-full max-w-md px-4 py-16">
      <h1 className="text-2xl font-semibold text-slate-900">새 비밀번호</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        메일 속 링크로 이 화면에 들어온 뒤에 새 비밀번호를 저장합니다. 8자 이상이어야 합니다.
      </p>
      <form action={action} className="mt-8 space-y-4">
        <label className="block text-sm font-medium text-slate-800">
          새 비밀번호
          <input
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        <label className="block text-sm font-medium text-slate-800">
          비밀번호 확인
          <input
            name="confirm"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        {state?.message && <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">{state.message}</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          {pending ? "저장 중…" : "비밀번호 저장"}
        </button>
      </form>
      <p className="mt-6 text-sm text-slate-600">
        링크가 열리지 않으면{" "}
        <Link className="underline" href="/forgot-password">
          비밀번호 찾기
        </Link>
        에서 다시 요청해 주세요.
      </p>
    </section>
  );
}
