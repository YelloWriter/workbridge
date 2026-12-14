"use client";

import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

export function DetailModal({
  open,
  onClose,
  title,
  subtitle,
  badge,
  children,
  footer,
  maxWidth = "max-w-2xl",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  maxWidth?: "max-w-xl" | "max-w-2xl" | "max-w-3xl";
}) {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-[#272d28]/50 p-4 backdrop-blur-[3px] sm:p-6"
      onClick={onClose}
    >
      <div
        className={`wb-animate-pop flex max-h-[88dvh] w-full ${maxWidth} flex-col overflow-hidden rounded-3xl border border-wb-line bg-wb-ivory shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-wb-line bg-white px-6 py-5">
          <div className="min-w-0">
            {badge && <div className="mb-2 flex flex-wrap items-center gap-1.5">{badge}</div>}
            <h2 className="text-lg font-bold tracking-tight text-wb-ink sm:text-xl">{title}</h2>
            {subtitle && <p className="mt-1 text-xs leading-5 text-wb-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="모달 닫기"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-wb-line bg-wb-cream text-wb-ink transition hover:bg-[#e9ebe0]"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

        {footer && (
          <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-wb-line bg-white px-6 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
