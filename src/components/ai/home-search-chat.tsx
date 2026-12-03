"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import type { ChatAnswer, ChatTurn } from "./home-search-agent";

// 홈 히어로에 끼우는 AI 챗봇. <HomeSearchChat /> 하나만 넣으면 된다.
// 서버 파일(home-search-agent)의 타입만 가져오고 코드는 가져오지 않는다.

type Message =
  | { role: "user"; text: string }
  | { role: "assistant"; text: string; answer?: ChatAnswer };

const EXAMPLES = [
  "React로 쇼핑몰 만드는 프로젝트 찾아줘",
  "앱 디자인 맡길 프리랜서 있어?",
  "300만원 이하 웹 개발 일감",
  "결제는 어떻게 진행돼?",
];

const won = (n: number) => `${Math.round(n / 10_000).toLocaleString("ko-KR")}만원`;
const safeHref = (href: string | null) =>
  href && /^\/(projects|partners)(?:[?/]|$)/.test(href) && !/[\\\u0000- ]/.test(href) ? href : null;

export function HomeSearchChat({ className = "" }: { className?: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const [pending, setPending] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, pending]);

  async function ask(question: string) {
    const q = question.trim();
    if (q.length < 2 || pending) return;
    const history: ChatTurn[] = messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, { role: "user", text: q }]);
    setText("");
    setPending(true);
    try {
      const response = await fetch("/api/ai/home-search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: q, history }),
      });
      const data = (await response.json()) as Partial<ChatAnswer>;
      if (!response.ok || typeof data.reply !== "string") throw new Error(data.message ?? "fail");
      setMessages((prev) => [...prev, { role: "assistant", text: data.reply!, answer: data as ChatAnswer }]);
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", text: "지금은 답하지 못했어요. 잠시 후 다시 물어봐 주세요." }]);
    } finally {
      setPending(false);
    }
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void ask(text);
  }

  return (
    <section aria-label="AI 도우미" className={`w-full max-w-2xl rounded-2xl bg-white/95 text-slate-900 shadow-xl ring-1 ring-black/5 backdrop-blur ${className}`}>
      <header className="flex items-center gap-2 border-b border-slate-100 px-4 py-3 text-sm font-semibold">
        <Sparkles size={16} aria-hidden="true" className="text-indigo-600" />
        필요한 걸 말로 적어 주세요
      </header>

      <div ref={listRef} role="log" aria-live="polite" className="max-h-80 space-y-3 overflow-y-auto px-4 py-3 text-sm">
        {messages.length === 0 && (
          <div>
            <p className="text-slate-600">카테고리를 하나씩 열어 볼 필요 없이, 찾는 일이나 함께할 사람을 적으면 골라 드려요.</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {EXAMPLES.map((example) => (
                <li key={example}>
                  <button type="button" onClick={() => void ask(example)} disabled={pending}
                    className="rounded-full border border-slate-200 px-3 py-1 text-xs text-slate-700 hover:bg-slate-50 disabled:opacity-50">
                    {example}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : ""}>
            <p className={m.role === "user"
              ? "max-w-[85%] rounded-2xl rounded-br-sm bg-indigo-600 px-3 py-2 text-white"
              : "max-w-[95%] whitespace-pre-line text-slate-800"}>
              {m.text}
            </p>
            {m.role === "assistant" && m.answer && <Results answer={m.answer} />}
          </div>
        ))}

        {pending && <p className="text-slate-500">찾는 중…</p>}
      </div>

      <form onSubmit={onSubmit} className="flex items-center gap-2 border-t border-slate-100 p-3">
        <label className="sr-only" htmlFor="home-search-chat-input">AI 도우미에게 물어보기</label>
        <input id="home-search-chat-input" value={text} onChange={(e) => setText(e.target.value)} maxLength={500}
          placeholder="예: 다음 달까지 예약 앱 만들어 줄 개발자를 찾아요" autoComplete="off" disabled={pending}
          className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-500" />
        <button type="submit" disabled={pending || text.trim().length < 2}
          className="inline-flex items-center gap-1 rounded-xl bg-indigo-600 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          보내기 <ArrowRight size={16} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}

function Results({ answer }: { answer: ChatAnswer }) {
  const more = safeHref(answer.href);
  if (!answer.projects.length && !answer.freelancers.length && !more) return null;
  return (
    <div className="mt-2 space-y-2">
      {answer.projects.length > 0 && (
        <ul className="space-y-1.5">
          {answer.projects.map((p) => (
            <li key={p.id}>
              <Link href={`/projects/${p.id}`} className="block rounded-lg border border-slate-200 px-3 py-2 hover:bg-slate-50">
                <span className="font-medium">{p.title}</span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  {p.category} · 예산 {won(p.budget)}{p.skills.length ? ` · ${p.skills.join(", ")}` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {answer.freelancers.length > 0 && (
        <ul className="space-y-1.5">
          {answer.freelancers.map((f) => (
            <li key={f.id}>
              <Link href={`/users/${f.id}`} className="block rounded-lg border border-slate-200 px-3 py-2 hover:bg-slate-50">
                <span className="font-medium">{f.name}</span>
                <span className="mt-0.5 block text-xs text-slate-500">
                  {[f.category, f.careerYears != null ? `경력 ${f.careerYears}년` : "", f.reviewCount ? `별점 ${f.rating?.toFixed(1)} (${f.reviewCount})` : "", f.skills.join(", ")]
                    .filter(Boolean).join(" · ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {more && (
        <Link href={more} className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 underline">
          {more.startsWith("/partners") ? "프리랜서 전체 보기" : "조건에 맞는 프로젝트 모두 보기"} <ArrowRight size={12} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
