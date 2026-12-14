"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, X } from "lucide-react";

export interface SitePopupData {
  id: string;
  title: string;
  subtitle: string | null;
  image_url: string;
  link_url: string | null;
  cta_label: string;
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function SitePopupModal({ popup }: { popup: SitePopupData }) {
  const storageKey = `wb_popup_dismissed_${popup.id}`;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const dismissedDate = window.localStorage.getItem(storageKey);
      if (dismissedDate === todayKey()) return;
    } catch {
      /* ignore storage access errors */
    }
    const timer = window.setTimeout(() => setOpen(true), 450);
    return () => window.clearTimeout(timer);
  }, [storageKey]);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open || typeof document === "undefined") return null;

  function dismissToday() {
    try {
      window.localStorage.setItem(storageKey, todayKey());
    } catch {
      /* ignore */
    }
    setOpen(false);
  }

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={popup.title}
      className="fixed inset-0 z-[9999] flex items-start justify-center overflow-y-auto bg-black/55 px-4 pb-8 pt-6 backdrop-blur-[2px] sm:pt-12"
      onClick={() => setOpen(false)}
    >
      <div
        className="wb-animate-pop relative w-full max-w-[420px] overflow-hidden rounded-[28px] border border-wb-line bg-white shadow-[0_28px_70px_rgba(0,0,0,0.28)]"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="팝업 닫기"
          className="absolute right-3 top-3 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/90 text-wb-ink shadow-sm backdrop-blur-xs transition hover:scale-105 hover:bg-white"
        >
          <X size={16} />
        </button>

        <Link href={popup.link_url || "/studio"} onClick={() => setOpen(false)} className="block">
          <div className="aspect-square w-full overflow-hidden bg-wb-ivory">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={popup.image_url}
              alt={popup.title}
              className="h-full w-full object-cover transition duration-500 hover:scale-[1.02]"
            />
          </div>
        </Link>

        <div className="space-y-3 bg-white px-5 pb-5 pt-4">
          {popup.subtitle && (
            <p className="text-center text-xs leading-5 text-wb-muted">{popup.subtitle}</p>
          )}
          <Link
            href={popup.link_url || "/studio"}
            onClick={() => setOpen(false)}
            className="wb-btn-pop flex w-full items-center justify-center gap-1.5 rounded-full bg-wb-coral px-5 py-3 text-sm font-bold text-white shadow-sm hover:bg-wb-coral-hover"
          >
            <span>{popup.cta_label}</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>

        <div className="flex items-center justify-between border-t border-wb-line bg-wb-cream px-5 py-2.5 text-xs">
          <button
            type="button"
            onClick={dismissToday}
            className="font-medium text-wb-muted transition hover:text-wb-ink"
          >
            오늘 하루 보지 않기
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="font-bold text-wb-ink transition hover:text-wb-coral"
          >
            닫기
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
