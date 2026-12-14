"use client";

import { useEffect, useRef, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";

const EASING = "cubic-bezier(0.22, 1, 0.36, 1)";

/** Progressive enhancement: server HTML stays visible without JavaScript. */
export function StudioMotion({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const reduced = useRef(false);
  const animations = useRef(new Set<Animation>());

  useEffect(() => {
    const element = root.current;
    if (!element || typeof Element.prototype.animate !== "function") return;
    const motionPreference = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    const running = animations.current;
    let observer: IntersectionObserver | undefined;
    let frame = 0;

    const track = (animation: Animation) => {
      running.add(animation);
      animation.finished.then(
        () => running.delete(animation),
        () => running.delete(animation),
      );
      return animation;
    };
    const reveal = (target: HTMLElement, delay = 0, paused = false) => {
      const words = Array.from(
        target.querySelectorAll<HTMLElement>(".studio-word"),
      );
      const parts = words.length ? words : [target];
      return parts.map((part, index) => {
        const animation = track(
          part.animate(
            [
              {
                opacity: 0,
                filter: `blur(${words.length ? 16 : 9}px)`,
                transform: `translate3d(0, ${words.length ? 24 : 32}px, 0)`,
              },
              {
                opacity: 1,
                filter: "blur(0px)",
                transform: "translate3d(0, 0, 0)",
              },
            ],
            {
              duration: words.length ? 1050 : 1150,
              delay: delay + index * 85,
              easing: EASING,
              fill: "backwards",
            },
          ),
        );
        if (paused) {
          animation.pause();
          animation.currentTime = 0;
        }
        return animation;
      });
    };
    const hero = () => {
      if (reduced.current) return;
      running.forEach((animation) => {
        const target = (animation.effect as KeyframeEffect | null)?.target;
        if (target instanceof Element && target.closest(".studio-intro-hero"))
          animation.cancel();
      });
      element
        .querySelectorAll<HTMLElement>("[data-studio-hero]")
        .forEach((target) =>
          reveal(target, Number(target.dataset.studioHero) || 0),
        );
      const atmosphere = element.querySelector<HTMLElement>(
        ".studio-hero-atmosphere",
      );
      if (atmosphere)
        track(
          atmosphere.animate(
            [
              { opacity: 0, transform: "scale(0.7)", filter: "blur(35px)" },
              { opacity: 1, transform: "scale(1)", filter: "blur(0px)" },
            ],
            { duration: 1900, easing: EASING, fill: "backwards" },
          ),
        );
    };
    const stop = () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
      running.forEach((animation) => animation.cancel());
      running.clear();
    };
    const start = () => {
      stop();
      reduced.current = motionPreference.matches;
      if (reduced.current) return;
      hero();
      if (!("IntersectionObserver" in window)) return;
      const groups = new Map<Element, Animation[]>();
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            groups.get(entry.target)?.forEach((animation) => animation.play());
            groups.delete(entry.target);
            observer?.unobserve(entry.target);
          });
        },
        { threshold: 0.08, rootMargin: "0px 0px -35px 0px" },
      );
      element
        .querySelectorAll<HTMLElement>("[data-studio-reveal]")
        .forEach((target) => {
          // Don't hide content the visitor has already scrolled past (hash links / restored scroll).
          if (target.getBoundingClientRect().bottom < 0) return;
          groups.set(
            target,
            reveal(target, Number(target.dataset.studioDelay) || 0, true),
          );
          observer?.observe(target);
        });
    };
    const replayNavigation = (event: MouseEvent) => {
      if (
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey ||
        !(event.target instanceof Element)
      )
        return;
      const anchor = event.target.closest<HTMLAnchorElement>("a[href]");
      if (
        !anchor ||
        anchor.target === "_blank" ||
        anchor.hasAttribute("download")
      )
        return;
      const url = new URL(anchor.href, window.location.href);
      if (
        url.origin === window.location.origin &&
        url.pathname === "/studio" &&
        !url.hash &&
        !url.search
      ) {
        frame = requestAnimationFrame(hero);
      }
    };
    start();
    motionPreference.addEventListener("change", start);
    document.addEventListener("click", replayNavigation);
    return () => {
      stop();
      motionPreference.removeEventListener("change", start);
      document.removeEventListener("click", replayNavigation);
    };
  }, []);

  function bloom(event: ReactMouseEvent<HTMLDivElement>) {
    if (
      reduced.current ||
      event.detail === 0 ||
      event.button !== 0 ||
      !(event.target instanceof Element)
    )
      return;
    const hero = event.target.closest<HTMLElement>(".studio-intro-hero");
    const glow = hero?.querySelector<HTMLElement>(".studio-hero-bloom");
    if (!hero || !glow || typeof glow.animate !== "function") return;
    const rect = hero.getBoundingClientRect();
    glow.style.left = `${event.clientX - rect.left}px`;
    glow.style.top = `${event.clientY - rect.top}px`;
    glow.getAnimations().forEach((animation) => animation.cancel());
    const animation = glow.animate(
      [
        { opacity: 0.6, transform: "translate(-50%, -50%) scale(0.08)" },
        { opacity: 0, transform: "translate(-50%, -50%) scale(1.6)" },
      ],
      { duration: 1550, easing: EASING },
    );
    const running = animations.current;
    running.add(animation);
    animation.finished.then(
      () => running.delete(animation),
      () => running.delete(animation),
    );
  }

  return (
    <div ref={root} className="studio-motion" onClick={bloom}>
      {children}
    </div>
  );
}
