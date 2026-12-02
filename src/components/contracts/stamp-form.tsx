"use client";

import { useActionState } from "react";
import { uploadStamp, type ContractActionState } from "@/app/contracts/actions";

export function StampForm({ contractId }: { contractId: string }) {
  const [state, action, pending] = useActionState(uploadStamp, {} as ContractActionState);
  return (
    <form action={action} className="mt-4 space-y-3 rounded-xl border border-slate-200 p-4">
      <input type="hidden" name="contract_id" value={contractId} />
      <p className="text-sm font-medium">도장 이미지</p>
      <p className="text-xs leading-5 text-slate-500">화면 서명은 그대로 두고, 서명 옆에 올릴 이미지만 추가합니다. png, jpg, webp, 2MB 이하.</p>
      <input name="stamp" type="file" accept="image/png,image/jpeg,image/webp" required className="text-sm" />
      <button type="submit" disabled={pending} className="rounded-lg bg-slate-900 px-4 py-2 text-sm text-white disabled:opacity-60">
        {pending ? "올리는 중…" : "도장 올리기"}
      </button>
      {state.error && <p className="text-sm text-red-700">{state.error}</p>}
      {state.ok && <p className="text-sm text-teal-800">도장을 저장했습니다.</p>}
    </form>
  );
}
