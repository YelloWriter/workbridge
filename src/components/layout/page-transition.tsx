"use client";

import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";

function PageTransitionInner({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [gleaming, setGleaming] = useState(false);

  useEffect(() => {
    setGleaming(true);
    const timer = window.setTimeout(() => setGleaming(false), 620);
    return () => window.clearTimeout(timer);
  }, [pathname]);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-wb-reveal]"));
    if (!nodes.length) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((el) => el.setAttribute("data-wb-visible", "true"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.setAttribute("data-wb-visible", "true");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
    );

    nodes.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [pathname]);

  return (
    <>
      {gleaming && (
        <div
          aria-hidden="true"
          className="wb-route-gleam pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px]"
        />
      )}
      <div key={pathname} className="wb-page-enter">
        {children}
      </div>
    </>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="wb-page-enter">{children}</div>}>
      <PageTransitionInner>{children}</PageTransitionInner>
    </Suspense>
  );
}
