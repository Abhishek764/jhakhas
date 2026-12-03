"use client";

import { useEffect, useRef, useState } from "react";
import { isLite } from "@/lib/device";

/**
 * A full-bleed looping video behind the page. The poster paints first; the
 * video plays muted once it can. Visitors who ask for reduced motion or for
 * data saving keep the still poster.
 */
export default function VideoBackground({ src, poster }: { src: string; poster: string }) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const [still, setStill] = useState(true);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const saveData = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    if (reduced || saveData || isLite()) return;
    setStill(false);
  }, []);

  useEffect(() => {
    const video = ref.current;
    if (still || !video) return;
    video.play().catch(() => {
      // Autoplay refused (e.g. low-power mode): the poster stays.
    });
    // A hidden tab has no reason to decode video.
    const onVisibility = () => (document.hidden ? video.pause() : video.play().catch(() => {}));
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [still]);

  return (
    <video
      ref={ref}
      aria-hidden="true"
      poster={poster}
      src={still ? undefined : src}
      muted
      loop
      playsInline
      preload="none"
      className="h-full w-full object-cover"
    />
  );
}
