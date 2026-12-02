"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const SCENES = [
  {
    kicker: "장면 1",
    title: "하고 싶은 일을 프로젝트로 올립니다",
    body: "의뢰인이 제목, 분야, 예산을 적으면 모집이 시작됩니다.",
    wash: "from-slate-900 to-slate-700",
  },
  {
    kicker: "장면 2",
    title: "프리랜서가 지원서를 보냅니다",
    body: "기간과 제안 금액을 적고, 의뢰인은 한 명을 고릅니다.",
    wash: "from-teal-950 to-slate-800",
  },
  {
    kicker: "장면 3",
    title: "서명 뒤에 결제를 보관합니다",
    body: "일이 끝나면 수수료를 뺀 금액을 정산하고 리뷰를 남깁니다.",
    wash: "from-slate-800 to-teal-900",
  },
] as const;

function subscribeReducedMotion(onStoreChange: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function reducedMotionSnapshot() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function ScrollHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [index, setIndex] = useState(0);
  const reduceMotion = useSyncExternalStore(subscribeReducedMotion, reducedMotionSnapshot, () => false);

  useEffect(() => {
    if (reduceMotion) return;
    const onScroll = () => {
      const section = sectionRef.current;
      if (!section) return;
      const total = section.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const passed = Math.min(Math.max(-section.getBoundingClientRect().top, 0), total);
      const next = Math.min(SCENES.length - 1, Math.floor((passed / total) * SCENES.length));
      setIndex(next);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [reduceMotion]);

  function showScene(next: number) {
    setIndex(next);
    if (reduceMotion) return;
    const section = sectionRef.current;
    if (!section) return;
    const total = section.offsetHeight - window.innerHeight;
    const start = section.getBoundingClientRect().top + window.scrollY;
    const target = start + (total * (next + 0.45)) / SCENES.length;
    window.scrollTo({ top: target, behavior: "auto" });
  }

  const scene = SCENES[index];

  return (
    <section
      ref={sectionRef}
      aria-labelledby="scroll-hero-title"
      className={reduceMotion ? "bg-slate-950" : "relative h-[280vh] bg-slate-950"}
    >
      <div className={reduceMotion ? "wb-page py-16" : "sticky top-[var(--wb-header)] flex h-[calc(100vh-var(--wb-header))] items-center"}>
        <div className={reduceMotion ? "" : "wb-page w-full"}>
          <div className={`overflow-hidden rounded-3xl bg-gradient-to-br ${scene.wash} px-6 py-10 text-white sm:px-10 sm:py-14`}>
            <p className="text-sm font-medium text-white/70">{scene.kicker}</p>
            <h1 id="scroll-hero-title" className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-5xl">
              {scene.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-7 text-white/80 sm:text-lg">{scene.body}</p>
            <div className="mt-8 flex gap-2" role="tablist" aria-label="장면 고르기">
              {SCENES.map((item, sceneIndex) => (
                <button
                  key={item.kicker}
                  type="button"
                  role="tab"
                  aria-selected={sceneIndex === index}
                  onClick={() => showScene(sceneIndex)}
                  className={`h-2.5 rounded-full ${sceneIndex === index ? "w-10 bg-white" : "w-2.5 bg-white/40"}`}
                >
                  <span className="sr-only">{item.kicker}</span>
                </button>
              ))}
            </div>
          </div>
          {!reduceMotion && (
            <p className="mt-4 text-sm text-white/70">화면을 아래로 내리면 다음 장면으로 넘어갑니다.</p>
          )}
        </div>
      </div>
    </section>
  );
}
