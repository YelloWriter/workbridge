"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";

export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const element = video.current;
    if (!element) return;
    const syncMotion = () => {
      if (media.matches) {
        element.pause();
        element.removeAttribute("src");
        element.load();
      } else {
        element.src = "/videos/home/team-collaboration.mp4";
        void element.play().catch(() => setPlaying(false));
      }
    };
    syncMotion();
    media.addEventListener("change", syncMotion);
    return () => { media.removeEventListener("change", syncMotion); element.pause(); };
  }, []);

  async function togglePlayback() {
    if (!video.current) return;
    if (playing) video.current.pause();
    else {
      if (!video.current.getAttribute("src")) video.current.src = "/videos/home/team-collaboration.mp4";
      try { await video.current.play(); } catch { setFailed(true); }
    }
  }

  return <>
    <Image src="/images/home/hero-poster.jpg" alt="" fill sizes="100vw" preload className="wb-home-heroImage" />
    <video ref={video} className="wb-home-heroVideo" poster="/images/home/hero-poster.jpg" muted loop playsInline preload="none" aria-hidden="true" tabIndex={-1}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => { setFailed(true); setPlaying(false); }} />
    {!failed && <button type="button" onClick={togglePlayback} className="wb-home-videoToggle" aria-label={playing ? "배경 영상 일시정지" : "배경 영상 재생"}>
      {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}<span>{playing ? "영상 일시정지" : "영상 재생"}</span>
    </button>}
  </>;
}
