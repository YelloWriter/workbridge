"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, Search, Sparkles, ChevronDown } from "lucide-react";
import { HomeSearchChat } from "@/components/ai/home-search-chat";
import { LOCATIONS } from "@/components/projects/model";
import "./home.css";

type SearchMode = "keyword" | "ai";
export function HeroSearch() {
  const [mode, setMode] = useState<SearchMode>("keyword");
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  function changeMode(next: SearchMode) { setMode(next); }
  function moveTab(event: KeyboardEvent, index: number) {
    if (!["ArrowRight", "ArrowLeft", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0 : event.key === "End" ? 1 : 1 - index;
    changeMode(next === 0 ? "keyword" : "ai"); tabs.current[next]?.focus();
  }
  return <div className="wb-home-searchBox">
    <div className="wb-home-searchTabs" role="tablist" aria-label="프로젝트 검색 방식">
      {(["keyword", "ai"] as const).map((item, index) => <button key={item} ref={element => { tabs.current[index] = element; }} type="button" role="tab"
        id={`home-tab-${item}`} aria-selected={mode === item} aria-controls="home-search-panel" tabIndex={mode === item ? 0 : -1}
        onClick={() => changeMode(item)} onKeyDown={event => moveTab(event, index)}>
        {item === "keyword" ? <Search size={15} aria-hidden="true" /> : <Sparkles size={15} aria-hidden="true" />}
        {item === "keyword" ? "프로젝트 검색" : "AI로 찾아보기"}
        {item === "ai" && <span className="wb-home-newLabel">AI</span>}
      </button>)}
    </div>
    <div id="home-search-panel" role="tabpanel" aria-labelledby={`home-tab-${mode}`}>
      {mode === "ai" ? <HomeSearchChat /> : (
        <form action="/projects" method="get" role="search" aria-label="홈 프로젝트 검색" className="wb-home-searchForm">
          <label className="wb-home-queryLabel">
            <span>어떤 프로젝트를 찾으세요?</span>
            <input name="q" maxLength={100} placeholder="프로젝트명, 기술 또는 관심 분야" autoComplete="off" />
          </label>
          <label className="wb-home-regionSelect"><span>지역 선택</span>
            <select name="location" defaultValue="" aria-label="검색 지역">
              <option value="">전국</option>
              {LOCATIONS.filter(location => location !== "원격").map(location => <option key={location} value={location}>{location}</option>)}
              <option value="원격">원격 근무</option>
            </select>
            <ChevronDown size={14} aria-hidden="true" />
          </label>
          <button type="submit" className="wb-home-searchSubmit">검색<ArrowRight size={19} aria-hidden="true" /></button>
        </form>
      )}
    </div>
  </div>;
}
