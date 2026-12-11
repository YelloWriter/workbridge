"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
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

  // 새 답이 붙으면 맨 아래까지 바로 내린다. 부드럽게 내리는 도중에는 마지막 줄이 입력창 밑에 가려져 잘려 보였다.
  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const list = listRef.current;
      if (list) list.scrollTop = list.scrollHeight;
    });
    return () => cancelAnimationFrame(frame);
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

  // 모양은 홈 "프로젝트 검색" 탭(src/components/home/home.css 의 wb-home-searchForm 등)과 같은 색·크기·여백을 쓴다.
  return (
    <section aria-label="AI 도우미" className={`w-full text-[#2c322c] ${className}`}>
      <div ref={listRef} role="log" aria-live="polite" className="max-h-[min(60vh,32rem)] space-y-4 overflow-y-auto pb-5 text-[14px] leading-[1.7] [overflow-wrap:anywhere]">
        {messages.length === 0 && (
          <div>
            <p className="text-[13px] text-[#70766c]">카테고리를 하나씩 열어 볼 필요 없이, 찾는 일이나 함께할 사람을 적으면 골라 드려요.</p>
            <ul className="mt-3 flex flex-wrap gap-[7px]">
              {EXAMPLES.map((example) => (
                <li key={example}>
                  <button type="button" onClick={() => void ask(example)} disabled={pending}
                    className="rounded-[40px] border border-[#deded7] bg-white px-[14px] py-[7px] text-[12px] text-[#62685b] hover:bg-[#f5f5ed] disabled:cursor-wait disabled:opacity-65">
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
              ? "max-w-[85%] rounded-[18px] rounded-br-[6px] bg-[#e5e3dd] px-4 py-[9px] text-[#343731]"
              : "max-w-[95%] whitespace-pre-line text-[#333b31]"}>
              {m.text}
            </p>
            {m.role === "assistant" && m.answer && <Results answer={m.answer} />}
          </div>
        ))}

        {pending && <p className="text-[13px] text-[#878b80]">찾는 중…</p>}
      </div>

      <form onSubmit={onSubmit}
        className="flex min-h-[70px] items-center gap-[18px] rounded-[48px] border-2 border-[#deded7] bg-white py-2 pl-5 pr-[9px] max-[600px]:min-h-0 max-[600px]:gap-[14px] max-[600px]:rounded-[17px] max-[600px]:p-[14px]">
        <label htmlFor="home-search-chat-input" className="min-w-0 flex-1">
          <span className="mb-[5px] block text-[10px] font-[550] text-[#65685e] max-[600px]:text-[9px]">필요한 걸 말로 적어 주세요</span>
          <input id="home-search-chat-input" aria-label="AI 도우미에게 물어보기" value={text} onChange={(e) => setText(e.target.value)} maxLength={500}
            placeholder="예: 다음 달까지 예약 앱 만들어 줄 개발자를 찾아요" autoComplete="off" disabled={pending}
            className="h-[22px] w-full border-0 bg-transparent p-0 text-[14px] text-[#333b31] outline-0 placeholder:text-[#878b80] max-[600px]:text-[12px]" />
        </label>
        <button type="submit" disabled={pending || text.trim().length < 2}
          className="flex min-w-[98px] items-center justify-center gap-[13px] self-stretch rounded-[40px] bg-[#e5e3dd] px-[19px] py-[13px] text-[14px] text-[#343731] hover:bg-[#d4d2c9] disabled:cursor-not-allowed disabled:opacity-65 max-[600px]:min-w-[80px] max-[600px]:gap-[7px] max-[600px]:px-[13px] max-[600px]:py-[10px] max-[600px]:text-[12px]">
          보내기 <ArrowRight size={19} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}

function Results({ answer }: { answer: ChatAnswer }) {
  const more = safeHref(answer.href);
  if (!answer.projects.length && !answer.freelancers.length && !more) return null;
  return (
    <div className="mt-3 space-y-2">
      {answer.projects.length > 0 && (
        <ul className="space-y-2">
          {answer.projects.map((p) => (
            <li key={p.id}>
              <Link href={`/projects/${p.id}`} className="block rounded-[12px] border border-[#e1e4d8] bg-[#fffefa] px-4 py-3 transition-[border-color,box-shadow] hover:border-[#aaaf9d] hover:shadow-[0_8px_28px_#2a352710]">
                <span className="text-[14px] font-semibold tracking-[-0.3px] text-[#2c322c]">{p.title}</span>
                <span className="mt-1 block text-[12px] text-[#70766c]">
                  {p.category} · 예산 {won(p.budget)}{p.skills.length ? ` · ${p.skills.join(", ")}` : ""}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {answer.freelancers.length > 0 && (
        <ul className="space-y-2">
          {answer.freelancers.map((f) => (
            <li key={f.id}>
              <Link href={`/users/${f.id}`} className="block rounded-[12px] border border-[#e1e4d8] bg-[#fffefa] px-4 py-3 transition-[border-color,box-shadow] hover:border-[#aaaf9d] hover:shadow-[0_8px_28px_#2a352710]">
                <span className="text-[14px] font-semibold tracking-[-0.3px] text-[#2c322c]">{f.name}</span>
                <span className="mt-1 block text-[12px] text-[#70766c]">
                  {[f.category, f.careerYears != null ? `경력 ${f.careerYears}년` : "", f.reviewCount ? `별점 ${f.rating?.toFixed(1)} (${f.reviewCount})` : "", f.skills.join(", ")]
                    .filter(Boolean).join(" · ")}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {more && (
        <Link href={more} className="inline-flex items-center gap-[10px] pt-1 text-[12px] font-[550] text-[#4f5d43] hover:text-[#cb5845]">
          {more.startsWith("/partners") ? "프리랜서 전체 보기" : "조건에 맞는 프로젝트 모두 보기"} <ArrowRight size={12} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
