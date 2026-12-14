"use client";

import { useState, useTransition } from "react";
import { ChevronDown, Check, Sparkles } from "lucide-react";
import {
  NAV_HIGHLIGHT_STYLES,
  type NavHighlightItem,
  type NavHighlightTheme,
  type NavMenuKey,
} from "@/lib/nav-highlights";
import { saveNavHighlightsAction } from "./actions";

export function NavHighlightsEditor({ initialItems }: { initialItems: NavHighlightItem[] }) {
  const [items, setItems] = useState<NavHighlightItem[]>(initialItems);
  const [status, setStatus] = useState<{ type: "idle" | "saved" | "error"; message?: string }>({
    type: "idle",
  });
  const [isPending, startTransition] = useTransition();

  function updateItem(
    key: NavMenuKey,
    patch: Partial<Pick<NavHighlightItem, "is_highlighted" | "badge_text" | "theme">>
  ) {
    setItems((prev) =>
      prev.map((item) => (item.menu_key === key ? { ...item, ...patch } : item))
    );
    if (status.type !== "idle") setStatus({ type: "idle" });
  }

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveNavHighlightsAction(
        items.map((item) => ({
          menu_key: item.menu_key,
          is_highlighted: item.is_highlighted,
          badge_text: item.badge_text,
          theme: item.theme,
        }))
      );
      if (!res.ok) {
        setStatus({ type: "error", message: res.error ?? "저장에 실패했습니다." });
        return;
      }
      setStatus({
        type: "saved",
        message: "저장 완료! 상단 메뉴 강조 태그가 사이트 전체에 바로 반영되었어요.",
      });
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("wb:nav-highlights-updated"));
      }
    });
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Live Preview */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles size={16} className="text-wb-coral" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">실시간 상단 메뉴 미리보기</h2>
          </div>
          <span className="text-xs text-slate-500">
            체크하거나 문구를 바꾸면 아래 미리보기가 바로 바뀝니다.
          </span>
        </div>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-wb-line bg-[#fffffc] px-6 py-8">
          <div className="flex min-w-max items-center justify-center gap-7 text-[13px] font-medium text-[#292d2b]">
            {items.map((item) => {
              const style = NAV_HIGHLIGHT_STYLES[item.theme];
              const badge = item.badge_text.trim();
              if (item.is_highlighted) {
                return (
                  <span
                    key={item.menu_key}
                    className={`relative inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-extrabold transition ${style.lightPill}`}
                  >
                    {badge && (
                      <span
                        className={`pointer-events-none absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-extrabold leading-tight shadow-sm ${style.badge}`}
                      >
                        {badge}
                      </span>
                    )}
                    <span>{item.label}</span>
                    {item.menu_key === "guide" && <ChevronDown size={14} aria-hidden="true" />}
                  </span>
                );
              }
              return (
                <span
                  key={item.menu_key}
                  className="inline-flex items-center gap-1 py-1.5 font-medium text-[#292d2b]"
                >
                  <span>{item.label}</span>
                  {item.menu_key === "guide" && <ChevronDown size={14} aria-hidden="true" />}
                </span>
              );
            })}
          </div>
        </div>
      </section>

      {/* Per-Menu Controls */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-slate-900">메뉴별 강조 설정</h2>
            <p className="mt-1 text-xs text-slate-500">
              강조에 체크하고 강조 문구를 입력한 뒤 저장하면 헤더 메뉴에 즉시 적용됩니다.
            </p>
          </div>
          <button
            type="submit"
            disabled={isPending}
            className="wb-btn-pop inline-flex items-center gap-1.5 rounded-full bg-wb-coral px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-wb-coral-hover disabled:opacity-60"
          >
            <Check size={14} aria-hidden="true" />
            {isPending ? "반영 중..." : "저장하고 바로 반영하기"}
          </button>
        </div>

        {status.type === "saved" && (
          <p className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-800">
            {status.message}
          </p>
        )}
        {status.type === "error" && (
          <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
            {status.message}
          </p>
        )}

        <div className="mt-5 divide-y divide-slate-100">
          {items.map((item) => (
            <article
              key={item.menu_key}
              className="grid items-center gap-4 py-4 md:grid-cols-[180px_100px_1fr_170px]"
            >
              <header>
                <h3 className="text-sm font-bold text-slate-900">{item.label}</h3>
                <p className="text-[11px] text-slate-400">
                  {item.is_highlighted ? "강조 표시 중" : "일반 메뉴"}
                </p>
              </header>

              <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-800">
                <input
                  type="checkbox"
                  checked={item.is_highlighted}
                  onChange={(e) =>
                    updateItem(item.menu_key, { is_highlighted: e.target.checked })
                  }
                  className="h-4 w-4 accent-wb-coral"
                />
                <span>강조 체크</span>
              </label>

              <div>
                <input
                  type="text"
                  maxLength={30}
                  value={item.badge_text}
                  onChange={(e) =>
                    updateItem(item.menu_key, { badge_text: e.target.value })
                  }
                  placeholder="강조 문구 입력 (예: 첫 런칭 팩 20% 할인, NEW)"
                  aria-label={`${item.label} 강조 문구`}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-wb-coral focus:outline-none"
                />
              </div>

              <div>
                <select
                  value={item.theme}
                  onChange={(e) =>
                    updateItem(item.menu_key, {
                      theme: e.target.value as NavHighlightTheme,
                    })
                  }
                  aria-label={`${item.label} 강조 색상`}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 focus:border-wb-coral focus:outline-none"
                >
                  {(Object.keys(NAV_HIGHLIGHT_STYLES) as NavHighlightTheme[]).map((themeKey) => (
                    <option key={themeKey} value={themeKey}>
                      {NAV_HIGHLIGHT_STYLES[themeKey].name}
                    </option>
                  ))}
                </select>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-4 flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={isPending}
            className="wb-btn-pop inline-flex items-center gap-1.5 rounded-full bg-wb-coral px-5 py-2.5 text-xs font-bold text-white shadow-xs hover:bg-wb-coral-hover disabled:opacity-60"
          >
            <Check size={14} aria-hidden="true" />
            {isPending ? "반영 중..." : "저장하고 바로 반영하기"}
          </button>
        </div>
      </section>
    </form>
  );
}
