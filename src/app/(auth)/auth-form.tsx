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
          빌드업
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
              placeholder="hello@buildup.kr"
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
            className="flex h-11 w-full items-center justify-center gap-3 rounded-full border border-[#747775]/45 bg-white px-4 text-sm font-medium text-[#1f1f1f] shadow-2xs transition hover:border-[#747775]/70 hover:bg-[#f8f9fa] active:bg-[#f1f3f4] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1a73e8]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="shrink-0"
            >
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span>Google로 계속하기</span>
          </button>
        </form>

        <div className="mt-6 border-t border-wb-line pt-5 text-xs leading-6 text-wb-muted">{footer}</div>
      </div>
    </section>
  );
}
