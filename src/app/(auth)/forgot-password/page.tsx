"use client";

import Link from "next/link";
import { useActionState } from "react";
import { requestPasswordReset, type AuthState } from "@/app/(auth)/actions";

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState<AuthState, FormData>(requestPasswordReset, null);

  return (
    <section className="mx-auto w-full max-w-md px-4 py-16">
      <h1 className="text-2xl font-semibold text-slate-900">비밀번호 찾기</h1>
      <p className="mt-2 text-sm leading-6 text-slate-600">
        가입한 이메일을 적으면 비밀번호를 다시 정하는 링크를 보냅니다. 그 주소로 계정이 있을 때만 메일이 갑니다.
      </p>
      <form action={action} className="mt-8 space-y-4">
        <label className="block text-sm font-medium text-slate-800">
          이메일
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
          />
        </label>
        {state?.message && <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">{state.message}</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          {pending ? "보내는 중…" : "재설정 링크 보내기"}
        </button>
      </form>
      <p className="mt-6 text-sm text-slate-600">
        <Link className="underline" href="/login">
          로그인으로 돌아가기
        </Link>
      </p>
    </section>
  );
}
