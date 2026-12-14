"use client";

import { useActionState, type ReactNode } from "react";
import { signInWithGoogle, type AuthState } from "@/app/(auth)/actions";

export function AuthForm({
  title,
  description,
  action,
  submitLabel,
  next,
  showConfirm = false,
  extraMessage,
  footer,
}: {
  title: string;
  description: string;
  action: (state: AuthState, formData: FormData) => Promise<AuthState>;
  submitLabel: string;
  next: string;
  showConfirm?: boolean;
  extraMessage?: string;
  footer: ReactNode;
}) {
  const [state, formAction, pending] = useActionState(action, null);

  return (
    <section className="mx-auto w-full max-w-md px-5 py-14 sm:py-20">
      <div className="wb-card p-7 sm:p-9">
        <p className="inline-flex rounded-full bg-wb-cream px-3 py-1 text-xs font-semibold text-wb-coral">
          WorkBridge
        </p>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-wb-ink">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-wb-muted">{description}</p>

        <form action={formAction} className="mt-7 space-y-4">
          <input type="hidden" name="next" value={next} />
          <label className="block text-xs font-semibold text-wb-ink">
            이메일
            <input
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="hello@workbridge.kr"
              className="mt-1.5 w-full rounded-xl border border-wb-line bg-wb-ivory px-4 py-3 text-sm font-normal text-wb-ink transition focus:border-wb-coral focus:outline-2 focus:outline-wb-coral/25"
            />
          </label>
          <label className="block text-xs font-semibold text-wb-ink">
            비밀번호
            <input
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete={showConfirm ? "new-password" : "current-password"}
              placeholder="8자 이상 입력"
              className="mt-1.5 w-full rounded-xl border border-wb-line bg-wb-ivory px-4 py-3 text-sm font-normal text-wb-ink transition focus:border-wb-coral focus:outline-2 focus:outline-wb-coral/25"
            />
          </label>
          {showConfirm && (
            <label className="block text-xs font-semibold text-wb-ink">
              비밀번호 확인
              <input
                name="confirm"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                placeholder="비밀번호를 한 번 더 입력"
                className="mt-1.5 w-full rounded-xl border border-wb-line bg-wb-ivory px-4 py-3 text-sm font-normal text-wb-ink transition focus:border-wb-coral focus:outline-2 focus:outline-wb-coral/25"
              />
            </label>
          )}
          {(state?.message || extraMessage) && (
            <p className="rounded-xl border border-[#f8cbc0] bg-[#fff4f1] px-4 py-2.5 text-xs font-medium text-wb-ink">
              {state?.message ?? extraMessage}
            </p>
          )}
          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-full bg-wb-coral px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-wb-coral-hover disabled:opacity-60"
          >
            {pending ? "처리 중…" : submitLabel}
          </button>
        </form>

        <div className="my-5 flex items-center gap-3 text-xs text-wb-muted">
          <span className="h-px flex-1 bg-wb-line" />
          <span>또는</span>
          <span className="h-px flex-1 bg-wb-line" />
        </div>

        <form action={signInWithGoogle}>
          <input type="hidden" name="next" value={next} />
          <button
            type="submit"
            className="w-full rounded-full border border-wb-line bg-white px-5 py-3 text-sm font-semibold text-wb-ink transition hover:bg-wb-cream"
          >
            구글로 계속하기
          </button>
        </form>

        <div className="mt-6 border-t border-wb-line pt-5 text-xs leading-6 text-wb-muted">{footer}</div>
      </div>
    </section>
  );
}
