"use client";

import { useActionState, useState } from "react";
import { completeRole } from "@/app/onboarding/actions";
import { ROLES } from "@/lib/constants";

export function RoleChoices({ next, initialError }: { next: string; initialError: boolean }) {
  const [state, action, pending] = useActionState(completeRole, null);
  const [selected, setSelected] = useState<string | null>(null);
  const message = state?.message ?? (initialError ? "역할을 저장하지 못했습니다. 다시 선택해 주세요." : null);

  return (
    <form action={action} aria-busy={pending} onSubmit={(event) => {
      const button = (event.nativeEvent as SubmitEvent).submitter;
      setSelected(button instanceof HTMLButtonElement ? button.value : null);
    }}>
      <input type="hidden" name="next" value={next} />
      <fieldset disabled={pending} className="mt-8 grid gap-4 sm:grid-cols-2">
        <legend className="sr-only">사용할 역할 선택</legend>
        {ROLES.map((role) => (
          <button key={role.value} type="submit" name="role" value={role.value}
            className="h-full w-full rounded-2xl border border-slate-200 p-6 text-left hover:border-slate-900 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-60">
            <span className="block text-lg font-semibold text-slate-900">
              {pending && selected === role.value ? `${role.label}로 시작하는 중…` : role.label}
            </span>
            <span className="mt-2 block text-sm leading-6 text-slate-600">
              {role.value === "client"
                ? "AI 런칭 스튜디오로 기획·견적을 정리하고 스타트업 빌더와 함께 출시해요."
                : "정리된 기획안과 체크포인트 보드로 불필요한 소통 없이 깔끔하게 작업해요."}
            </span>
          </button>
        ))}
      </fieldset>
      {pending && <p role="status" className="mt-4 text-sm text-slate-600">역할을 저장하고 다음 화면으로 이동하고 있습니다.</p>}
      {!pending && message && <p role="alert" className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{message}</p>}
    </form>
  );
}
