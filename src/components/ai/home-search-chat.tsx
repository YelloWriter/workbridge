"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

export function HomeSearchChat() {
  const router = useRouter();
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    try {
      const response = await fetch("/api/ai/home-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = (await response.json()) as { href?: string; message?: string };
      setMessage(data.message ?? "");
      if (data.href?.startsWith("/projects")) router.push(data.href);
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} role="search" className="mt-8 max-w-2xl space-y-3">
      <label className="block">
        <span className="sr-only">프로젝트 검색</span>
        <input
          value={text}
          onChange={(event) => setText(event.target.value)}
          maxLength={500}
          placeholder="어떤 프로젝트를 찾으세요? 예: 쇼핑몰, 앱, 로고"
          className="w-full rounded-lg border border-slate-300 bg-background p-4 focus:outline-2 focus:outline-teal-600"
        />
      </label>
      <button type="submit" disabled={pending} className="rounded-lg bg-teal-800 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60">
        {pending ? "찾는 중…" : "검색"}
      </button>
      {message && <p className="text-sm text-slate-600">{message}</p>}
    </form>
  );
}
