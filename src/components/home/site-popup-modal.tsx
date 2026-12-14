"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export interface SitePopupData {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string | null;
  html_content?: string | null;
  link_url: string | null;
  cta_label: string;
}

function sanitizePopupHtml(raw: string): string {
  return raw
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/\son\w+="[^"]*"/gi, "")
    .replace(/\son\w+='[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function SitePopupModal({ popups }: { popups: SitePopupData[] }) {
  const [visibleIds, setVisibleIds] = useState<string[]>([]);

  useEffect(() => {
    const active: string[] = [];
    for (const p of popups) {
      const storageKey = `wb_popup_dismissed_${p.id}`;
      let dismissed = false;
      try {
        dismissed = window.localStorage.getItem(storageKey) === todayKey();
      } catch {
        /* ignore */
      }
      if (!dismissed) active.push(p.id);
    }
    if (!active.length) return;
    const timer = window.setTimeout(() => setVisibleIds(active), 380);
    return () => window.clearTimeout(timer);
  }, [popups]);

  useEffect(() => {
    if (!visibleIds.length) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setVisibleIds([]);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visibleIds.length]);

  if (!visibleIds.length || typeof document === "undefined") return null;

  const openPopups = popups.filter((p) => visibleIds.includes(p.id));
  if (!openPopups.length) return null;

  function closeOne(id: string) {
    setVisibleIds((prev) => prev.filter((item) => item !== id));
  }

  function dismissToday(id: string) {
    try {
      window.localStorage.setItem(`wb_popup_dismissed_${id}`, todayKey());
    } catch {
      /* ignore */
    }
    closeOne(id);
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="WorkBridge 프로모션 팝업"
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-y-auto bg-black/55 p-4 backdrop-blur-[2px] sm:p-6"
      onClick={() => setVisibleIds([])}
    >
      <div
        className={`my-auto flex w-full flex-col items-center justify-center gap-5 md:flex-row md:items-stretch ${
          openPopups.length > 1 ? "max-w-[840px]" : "max-w-[400px]"
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {openPopups.map((popup) => {
          const isHolidayCard = popup.image_url === "holiday-event";
          return (
            <article
              key={popup.id}
              className="wb-animate-pop relative flex w-full max-w-[400px] flex-col justify-between overflow-hidden rounded-[28px] border border-wb-line bg-white shadow-[0_28px_70px_rgba(0,0,0,0.3)]"
            >
              <button
                type="button"
                onClick={() => closeOne(popup.id)}
                aria-label={`${popup.title} 닫기`}
                className={`absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full shadow-sm backdrop-blur-xs transition hover:scale-105 ${
                  isHolidayCard
                    ? "bg-white/15 text-white hover:bg-white/25"
                    : "bg-white/90 text-wb-ink hover:bg-white"
                }`}
              >
                <X size={16} />
              </button>

              {popup.html_content ? (
                <div className="flex flex-1 flex-col justify-between overflow-y-auto">
                  <div
                    className="w-full"
                    dangerouslySetInnerHTML={{ __html: sanitizePopupHtml(popup.html_content) }}
                  />
                  {popup.cta_label && popup.link_url && (
                    <div className="bg-white px-5 pb-4 pt-3">
                      <Link
                        href={popup.link_url}
                        onClick={() => setVisibleIds([])}
                        className="wb-btn-primary w-full px-5 py-3 text-sm"
                      >
                        <span>{popup.cta_label}</span>
                      </Link>
                    </div>
                  )}
                </div>
              ) : isHolidayCard ? (
                <div className="flex flex-1 flex-col justify-between">
                  <div className="relative overflow-hidden bg-gradient-to-br from-[#1f2e24] via-[#27382c] to-[#342321] px-6 pb-6 pt-7 text-center text-white">
                    <div aria-hidden="true" className="pointer-events-none absolute -left-8 -top-8 h-28 w-28 rounded-full bg-[#f6c967]/20 blur-2xl" />
                    <div aria-hidden="true" className="pointer-events-none absolute -bottom-8 -right-8 h-28 w-28 rounded-full bg-wb-coral/25 blur-2xl" />
                    <span className="inline-flex items-center gap-1 rounded-full bg-wb-coral px-3 py-1 text-[11px] font-extrabold text-white shadow-xs">
                      🎄 12월 한정 홀리데이 이벤트
                    </span>
                    <h2 className="mt-3 text-xl font-extrabold leading-snug tracking-tight">
                      올겨울 첫 런칭,
                      <br />
                      WorkBridge가 함께 쏩니다!
                    </h2>
                    <p className="mt-2 text-xs leading-5 text-white/80">
                      12월 31일까지 창업가와 빌더 모두에게 연말 특별 혜택을 드려요.
                    </p>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-3 bg-wb-ivory p-5">
                    <div className="space-y-2.5">
                      <div className="rounded-2xl border border-[#f3c4b9] bg-white p-3.5 shadow-2xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#fff4f1] px-2.5 py-0.5 text-[10px] font-extrabold text-wb-coral">
                            창업가 혜택
                          </span>
                          <span className="text-xs font-extrabold text-wb-coral">20% 할인</span>
                        </div>
                        <p className="mt-1.5 text-xs font-extrabold text-wb-ink">
                          첫 런칭 팩 20% 크리스마스 할인
                        </p>
                      </div>

                      <div className="rounded-2xl border border-wb-line bg-white p-3.5 shadow-2xs">
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-[#eef7f1] px-2.5 py-0.5 text-[10px] font-extrabold text-[#2f7d4e]">
                            빌더 혜택
                          </span>
                          <span className="text-xs font-extrabold text-[#2f7d4e]">수수료 50% 페이백</span>
                        </div>
                        <p className="mt-1.5 text-xs font-extrabold text-wb-ink">
                          첫 프로젝트 완료 시 정산 수수료 절반 환급
                        </p>
                      </div>
                    </div>

                    <Link
                      href={popup.link_url || "/builder-benefits"}
                      onClick={() => setVisibleIds([])}
                      className="wb-btn-dark w-full px-5 py-3 text-sm"
                    >
                      <span>{popup.cta_label}</span>
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex flex-1 flex-col justify-between">
                  {popup.image_url && (
                    <Link href={popup.link_url || "/studio"} onClick={() => setVisibleIds([])} className="block">
                      <div className="aspect-square w-full overflow-hidden bg-wb-ivory">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={popup.image_url}
                          alt={popup.title}
                          className="h-full w-full object-cover transition duration-500 hover:scale-[1.02]"
                        />
                      </div>
                    </Link>
                  )}

                  <div className="space-y-3 bg-white px-5 pb-5 pt-4">
                    {popup.subtitle && (
                      <p className="text-center text-xs leading-5 text-wb-muted">{popup.subtitle}</p>
                    )}
                    <Link
                      href={popup.link_url || "/studio"}
                      onClick={() => setVisibleIds([])}
                      className="wb-btn-primary w-full px-5 py-3 text-sm"
                    >
                      <span>{popup.cta_label}</span>
                    </Link>
                  </div>
                </div>
              )}

              <div className="flex items-center justify-between border-t border-wb-line bg-wb-cream px-5 py-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => dismissToday(popup.id)}
                  className="font-medium text-wb-muted transition hover:text-wb-ink"
                >
                  오늘 하루 보지 않기
                </button>
                <button
                  type="button"
                  onClick={() => closeOne(popup.id)}
                  className="font-bold text-wb-ink transition hover:text-wb-coral"
                >
                  닫기
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>,
    document.body
  );
}
