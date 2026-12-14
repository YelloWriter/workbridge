"use client";

import { useActionState, useOptimistic } from "react";
import type { FormState } from "./model";

// 서버 동작 하나를 버튼으로 실행합니다. (모집 마감, 삭제, 북마크)
// optimisticLabel / optimisticPressed 가 주어지면 서버 응답 전 UI를 즉시 낙관적 업데이트합니다.
export function ActionButton({
  action,
  label,
  pendingLabel,
  confirmText,
  className,
  ariaPressed,
  optimisticLabel,
  optimisticPressed,
}: {
  action: (prev: FormState, form: FormData) => Promise<FormState>;
  label: string;
  pendingLabel?: string;
  confirmText?: string;
  className: string;
  ariaPressed?: boolean;
  optimisticLabel?: string;
  optimisticPressed?: boolean;
}) {
  const [optimistic, setOptimistic] = useOptimistic(
    { label, pressed: ariaPressed },
    (_current, next: { label: string; pressed: boolean | undefined }) => next
  );

  const [state, formAction, pending] = useActionState(
    async (prev: FormState, formData: FormData) => {
      if (optimisticLabel !== undefined || optimisticPressed !== undefined) {
        setOptimistic({
          label: optimisticLabel ?? label,
          pressed: optimisticPressed ?? ariaPressed,
        });
      }
      return action(prev, formData);
    },
    {} as FormState
  );

  const displayLabel =
    pending && optimisticLabel === undefined ? (pendingLabel ?? "처리하고 있어요…") : optimistic.label;

  return (
    <form
      action={formAction}
      onSubmit={(event) => {
        if (confirmText && !window.confirm(confirmText)) event.preventDefault();
      }}
      className="flex flex-col gap-1"
    >
      <button
        type="submit"
        disabled={pending && optimisticLabel === undefined}
        aria-pressed={optimistic.pressed}
        className={className}
      >
        {displayLabel}
      </button>
      {state.error && <span role="alert" className="max-w-xs text-xs text-red-700">{state.error}</span>}
      {state.message && <span role="status" className="max-w-xs text-xs text-teal-800">{state.message}</span>}
    </form>
  );
}
