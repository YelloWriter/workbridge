"use client";

import { useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Search, Sparkles, ChevronDown } from "lucide-react";
import { LOCATIONS } from "@/components/projects/model";
import "./home.css";

type SearchMode = "keyword" | "ai";
export function HeroSearch() {
  const [mode, setMode] = useState<SearchMode>("keyword");
  const [text, setText] = useState("");
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const router = useRouter();
  function changeMode(next: SearchMode) { setMode(next); setMessage(""); }
  function moveTab(event: KeyboardEvent, index: number) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? 1 : 1 - index;
    changeMode(next === 0 ? "keyword" : "ai"); tabs.current[next]?.focus();
  }
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    if (mode === "keyword") return; // Native GET form also works without JavaScript.
    event.preventDefault(); setPending(true); setMessage("");
    try {
      const response = await fetch("/api/ai/home-search", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }) });
      if (!response.ok) throw new Error("Search unavailable");
      const data = await response.json() as { href?: string; message?: string };
      if (data.href && /^\/projects(?:\?|\/|$)/.test(data.href) && !/[\\\u0000-\u0020]/.test(data.href)) router.push(data.href);
      else setMessage(data.message ?? "검색 조건을 조금 더 자세히 적어 주세요.");
    } catch { setMessage("검색을 연결하지 못했어요. 잠시 후 다시 시도하거나 프로젝트 검색을 이용해 주세요."); }
    finally { setPending(false); }
  }
  return <div className="wb-home-searchBox">
    <div className="wb-home-searchTabs" role="tablist" aria-label="프로젝트 검색 방식">
      {(["keyword", "ai"] as const).map((item, index) => <button key={item} ref={element => { tabs.current[index] = element; }} type="button" role="tab"
        id={`home-tab-${item}`} aria-selected={mode === item} aria-controls="home-search-panel" tabIndex={mode === item ? 0 : -1}
        onClick={() => changeMode(item)} onKeyDown={event => moveTab(event, index)} disabled={pending}>
        {item === "keyword" ? <Search size={15} aria-hidden="true" /> : <Sparkles size={15} aria-hidden="true" />}
        {item === "keyword" ? "프로젝트 검색" : "AI로 찾아보기"}
        {item === "ai" && <span className="wb-home-newLabel">AI</span>}
      </button>)}
    </div>
    <div id="home-search-panel" role="tabpanel" aria-labelledby={`home-tab-${mode}`}>
      <form action="/projects" method="get" role="search" aria-label="홈 프로젝트 검색" onSubmit={onSubmit} className="wb-home-searchForm">
        <label className="wb-home-queryLabel">
          <span>{mode === "keyword" ? "어떤 프로젝트를 찾으세요?" : "하고 싶은 일을 자유롭게 적어 주세요"}</span>
          <input name="q" value={text} onChange={event => setText(event.target.value)} required={mode === "ai"} minLength={mode === "ai" ? 2 : undefined}
            maxLength={mode === "keyword" ? 100 : 500} placeholder={mode === "keyword" ? "프로젝트명, 기술 또는 관심 분야" : "예: React로 쇼핑몰을 만드는 프로젝트를 찾고 있어요"}
            autoComplete="off" disabled={pending} />
        </label>
        {mode === "keyword" && <label className="wb-home-regionSelect"><span>지역 선택</span>
          <select name="location" defaultValue="" aria-label="검색 지역">
            <option value="">전국</option>
            {LOCATIONS.filter(location => location !== "원격").map(location => <option key={location} value={location}>{location}</option>)}
            <option value="원격">원격 근무</option>
          </select>
          <ChevronDown size={14} aria-hidden="true" />
        </label>}
        <button type="submit" className="wb-home-searchSubmit" disabled={pending}>{pending ? "찾는 중…" : "검색"}<ArrowRight size={19} aria-hidden="true" /></button>
      </form>
    </div>
    {message && <p role="status" className="wb-home-searchMessage">{message}</p>}
  </div>;
}
