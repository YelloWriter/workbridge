"use client";

import { useActionState } from "react";
import { changeEmail, withdrawAccount, type AccountState } from "@/app/me/account/actions";

export function AccountForms({ email }: { email: string }) {
  const [emailState, emailAction, emailPending] = useActionState<AccountState, FormData>(changeEmail, null);
  const [leaveState, leaveAction, leavePending] = useActionState<AccountState, FormData>(withdrawAccount, null);

  return (
    <div className="mt-8 space-y-10">
      <form action={emailAction} className="max-w-xl space-y-4">
        <h2 className="text-lg font-semibold text-wb-ink">이메일 변경</h2>
        <p className="text-sm leading-6 text-wb-muted">지금 이메일은 {email || "확인되지 않음"} 입니다. 새 주소로 확인 링크가 갑니다.</p>
        <label className="block text-sm font-medium text-wb-ink">
          새 이메일
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={email}
            className="mt-1 w-full rounded-lg border border-wb-line px-3 py-2"
          />
        </label>
        {emailState?.message && (
          <p className={`rounded-lg px-3 py-2 text-sm ${emailState.ok ? "bg-teal-50 text-teal-900" : "bg-slate-100 text-slate-700"}`}>
            {emailState.message}
          </p>
        )}
        <button
          type="submit"
          disabled={emailPending}
          className="rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
        >
          {emailPending ? "저장 중…" : "이메일 변경"}
        </button>
      </form>

      <form action={leaveAction} className="max-w-xl space-y-4 border-t border-wb-line pt-8">
        <h2 className="text-lg font-semibold text-wb-ink">회원 탈퇴</h2>
        <p className="text-sm leading-6 text-wb-muted">
          프로필 행은 지우지 않고 탈퇴 시각만 기록합니다. 공개 프로필에서는 빠지고, 다시 로그인할 수 없습니다.
        </p>
        <label className="block text-sm font-medium text-wb-ink">
          확인 문구
          <input
            name="confirm"
            required
            placeholder="탈퇴"
            className="mt-1 w-full rounded-lg border border-wb-line px-3 py-2"
          />
        </label>
        {leaveState?.message && <p className="rounded-lg bg-slate-100 px-3 py-2 text-sm text-slate-700">{leaveState.message}</p>}
        <button
          type="submit"
          disabled={leavePending}
          className="rounded-lg border border-red-300 px-4 py-2.5 text-sm font-medium text-red-700 disabled:opacity-60"
        >
          {leavePending ? "처리 중…" : "탈퇴하기"}
        </button>
      </form>
    </div>
  );
}
