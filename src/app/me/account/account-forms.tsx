"use client";

import { useActionState, useState } from "react";
import { Bell, KeyRound, LogOut, Mail, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  changeEmail,
  changePassword,
  signOutAllDevices,
  updateNotificationConsent,
  withdrawAccount,
  type AccountState,
} from "@/app/me/account/actions";

export interface ConsentDefaults {
  marketing: boolean;
  email: boolean;
  sms: boolean;
  night: boolean;
}

export function AccountForms({
  email,
  lastSignInAt,
  initialConsent,
}: {
  email: string;
  lastSignInAt: string | null;
  initialConsent: ConsentDefaults;
}) {
  const [pwState, pwAction, pwPending] = useActionState<AccountState, FormData>(changePassword, null);
  const [emailState, emailAction, emailPending] = useActionState<AccountState, FormData>(changeEmail, null);
  const [consentState, consentAction, consentPending] = useActionState<AccountState, FormData>(
    updateNotificationConsent,
    null
  );
  const [leaveState, leaveAction, leavePending] = useActionState<AccountState, FormData>(withdrawAccount, null);

  const [marketing, setMarketing] = useState(initialConsent.marketing);
  const [emailAlert, setEmailAlert] = useState(initialConsent.email);
  const [smsAlert, setSmsAlert] = useState(initialConsent.sms);
  const [nightAlert, setNightAlert] = useState(initialConsent.night);

  return (
    <div className="mt-8 space-y-6">
      {/* 1. Password Change */}
      <form action={pwAction} className="wb-card space-y-4 p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[#fff4f1] text-wb-coral">
            <KeyRound size={17} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-wb-ink">비밀번호 변경</h2>
            <p className="text-xs text-wb-muted">안전한 계정 보호를 위해 8자 이상의 비밀번호를 권장해요.</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-xs font-bold text-wb-ink">
            새 비밀번호
            <input
              name="password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="8자 이상 입력"
              className="mt-1.5 w-full rounded-xl border border-wb-line bg-wb-ivory px-3.5 py-2.5 text-sm font-normal text-wb-ink focus:border-wb-coral focus:bg-white focus:outline-none"
            />
          </label>
          <label className="block text-xs font-bold text-wb-ink">
            새 비밀번호 확인
            <input
              name="password_confirm"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              placeholder="한 번 더 입력"
              className="mt-1.5 w-full rounded-xl border border-wb-line bg-wb-ivory px-3.5 py-2.5 text-sm font-normal text-wb-ink focus:border-wb-coral focus:bg-white focus:outline-none"
            />
          </label>
        </div>

        {pwState?.message && (
          <p
            className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
              pwState.ok ? "bg-emerald-50 text-emerald-800" : "bg-[#fff4f1] text-wb-coral"
            }`}
          >
            {pwState.message}
          </p>
        )}

        <button type="submit" disabled={pwPending} className="wb-btn-primary px-6 py-2.5 text-xs disabled:opacity-60">
          {pwPending ? "변경 중…" : "비밀번호 변경"}
        </button>
      </form>

      {/* 2. Notification & Marketing Consent Toggles */}
      <form action={consentAction} className="wb-card space-y-5 p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[#fef8eb] text-[#b87918]">
            <Bell size={17} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-wb-ink">알림 · 마케팅 수신 동의</h2>
            <p className="text-xs text-wb-muted">원하는 채널로 프로젝트 소식과 할인 혜택을 받아보세요.</p>
          </div>
        </div>

        <div className="divide-y divide-wb-line rounded-2xl border border-wb-line bg-wb-ivory/60 px-4">
          <ConsentToggleRow
            name="marketing_consent"
            checked={marketing}
            onChange={setMarketing}
            title="마케팅 정보 수신 동의"
            desc="런칭 팩 할인 쿠폰, 홀리데이 프로모션, 신규 기능 안내를 받아요."
          />
          <ConsentToggleRow
            name="email_consent"
            checked={emailAlert}
            onChange={setEmailAlert}
            title="이메일 발송 동의"
            desc="지원 수락, 전자계약 체결, 체크포인트 보고, 정산 완료 메일을 받아요."
          />
          <ConsentToggleRow
            name="sms_consent"
            checked={smsAlert}
            onChange={setSmsAlert}
            title="SMS · 카카오톡 알림톡 발송 동의"
            desc="미팅 일정, 에스크로 입금, 긴급 확인 요청을 모바일 알림으로 받아요."
          />
          <ConsentToggleRow
            name="night_consent"
            checked={nightAlert}
            onChange={setNightAlert}
            title="야간 알림 수신 동의 (21:00 ~ 08:00)"
            desc="오후 9시 이후에도 실시간 지원·체크포인트 알림을 즉시 받아요."
          />
        </div>

        {consentState?.message && (
          <p
            className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
              consentState.ok ? "bg-emerald-50 text-emerald-800" : "bg-[#fff4f1] text-wb-coral"
            }`}
          >
            {consentState.message}
          </p>
        )}

        <button type="submit" disabled={consentPending} className="wb-btn-dark px-6 py-2.5 text-xs disabled:opacity-60">
          {consentPending ? "저장 중…" : "수신 동의 설정 저장"}
        </button>
      </form>

      {/* 3. Email Change */}
      <form action={emailAction} className="wb-card space-y-4 p-6 sm:p-7">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[#eef7f1] text-[#2f7d4e]">
            <Mail size={17} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-wb-ink">이메일 변경</h2>
            <p className="text-xs text-wb-muted">
              현재 로그인 이메일은 <strong className="text-wb-ink">{email || "확인되지 않음"}</strong>입니다. 새 주소로 확인 링크가 발송돼요.
            </p>
          </div>
        </div>

        <label className="block text-xs font-bold text-wb-ink">
          새 이메일
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            defaultValue={email}
            className="mt-1.5 w-full rounded-xl border border-wb-line bg-wb-ivory px-3.5 py-2.5 text-sm font-normal text-wb-ink focus:border-wb-coral focus:bg-white focus:outline-none"
          />
        </label>

        {emailState?.message && (
          <p
            className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold ${
              emailState.ok ? "bg-emerald-50 text-emerald-800" : "bg-[#fff4f1] text-wb-coral"
            }`}
          >
            {emailState.message}
          </p>
        )}

        <button type="submit" disabled={emailPending} className="wb-btn-secondary px-6 py-2.5 text-xs disabled:opacity-60">
          {emailPending ? "저장 중…" : "이메일 변경"}
        </button>
      </form>

      {/* 4. Security & Login Session */}
      <section className="wb-card flex flex-wrap items-center justify-between gap-4 p-6 sm:p-7">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-[#eef2ff] text-[#4355c4]">
            <ShieldCheck size={17} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-wb-ink">로그인 보안 관리</h2>
            <p className="text-xs text-wb-muted">
              최근 로그인:{" "}
              {lastSignInAt
                ? new Date(lastSignInAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul" })
                : "현재 세션 로그인 중"}
            </p>
          </div>
        </div>
        <form action={signOutAllDevices}>
          <button type="submit" className="wb-btn-secondary px-4 py-2 text-xs">
            <LogOut size={13} aria-hidden="true" />
            <span>모든 기기에서 로그아웃</span>
          </button>
        </form>
      </section>

      {/* 5. Account Withdrawal */}
      <form action={leaveAction} className="rounded-3xl border border-red-200/80 bg-[#fffaf9] p-6 space-y-4 sm:p-7">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-2xl bg-red-50 text-red-600">
            <ShieldAlert size={17} aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-red-800">회원 탈퇴</h2>
            <p className="text-xs text-red-700/80">
              탈퇴하면 공개 프로필에서 제외되며, 같은 계정으로 다시 로그인할 수 없습니다.
            </p>
          </div>
        </div>

        <label className="block text-xs font-bold text-wb-ink">
          확인 문구 (아래 칸에 <strong>탈퇴</strong>라고 입력해 주세요)
          <input
            name="confirm"
            required
            placeholder="탈퇴"
            className="mt-1.5 w-full rounded-xl border border-red-200 bg-white px-3.5 py-2.5 text-sm font-normal text-wb-ink focus:border-red-500 focus:outline-none"
          />
        </label>

        {leaveState?.message && (
          <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">{leaveState.message}</p>
        )}

        <button
          type="submit"
          disabled={leavePending}
          className="inline-flex items-center justify-center rounded-full border border-red-300 bg-white px-5 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-50 disabled:opacity-60"
        >
          {leavePending ? "처리 중…" : "회원 탈퇴하기"}
        </button>
      </form>
    </div>
  );
}

function ConsentToggleRow({
  name,
  checked,
  onChange,
  title,
  desc,
}: {
  name: string;
  checked: boolean;
  onChange: (next: boolean) => void;
  title: string;
  desc: string;
}) {
  return (
    <label className="flex cursor-pointer items-center justify-between gap-4 py-3.5">
      <div>
        <p className="text-sm font-bold text-wb-ink">{title}</p>
        <p className="mt-0.5 text-xs text-wb-muted">{desc}</p>
      </div>
      <span className="relative inline-flex shrink-0 items-center">
        <input
          type="checkbox"
          name={name}
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="h-6 w-11 rounded-full bg-[#d6d9cc] transition peer-checked:bg-wb-coral" />
        <span className="pointer-events-none absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition peer-checked:translate-x-5" />
      </span>
    </label>
  );
}
