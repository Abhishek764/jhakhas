"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, type ComponentType } from "react";
import type { Background, ThemeOverlay } from "@/data/categories";
import { whenIdle } from "@/lib/cover";
import { isLite } from "@/lib/device";
import { cn } from "@/lib/utils";

/*
 * Each WebGL background is its own chunk, loaded only on the page that
 * uses it. ssr: false because they all need a canvas and window.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = ComponentType<any>;
const load = (importer: () => Promise<{ default: AnyComponent }>) => dynamic(importer, { ssr: false });

const BACKGROUNDS: Record<Background["kind"], AnyComponent> = {
  aurora: load(() => import("@/components/Aurora")),
  balatro: load(() => import("@/components/bits/Balatro")),
  darkveil: load(() => import("@/components/bits/DarkVeil")),
  galaxy: load(() => import("@/components/bits/Galaxy")),
  iridescence: load(() => import("@/components/bits/Iridescence")),
  lightrays: load(() => import("@/components/bits/LightRays")),
  lightning: load(() => import("@/components/bits/Lightning")),
  liquidchrome: load(() => import("@/components/bits/LiquidChrome")),
  orb: load(() => import("@/components/bits/Orb")),
  particles: load(() => import("@/components/bits/Particles")),
  plasma: load(() => import("@/components/bits/Plasma")),
  ripplegrid: load(() => import("@/components/bits/RippleGrid")),
  threads: load(() => import("@/components/bits/Threads")),
  vinyl: load(() => import("@/components/VinylPlayer")),
  video: load(() => import("@/components/VideoBackground")),
};

export default function ThemeBackground({
  bg,
  overlay = "none",
  opacity = 0.8,
}: {
  bg: Background;
  overlay?: ThemeOverlay;
  opacity?: number;
}) {
  const Component = BACKGROUNDS[bg.kind];
  // Start the WebGL layer only once the page is idle, so text and covers
  // paint first; then fade it in so a slow GPU never flashes black.
  const [mounted, setMounted] = useState(false);
  const [shown, setShown] = useState(false);
  // Low-end devices get a still colour wash instead of a live WebGL layer.
  const [lite, setLite] = useState(false);
  useEffect(() => {
    if (isLite() && bg.kind !== "video") {
      setLite(true);
      return;
    }
    // A video background shows its poster straight away; WebGL waits for idle.
    if (bg.kind === "video") {
      setMounted(true);
      return;
    }
    return whenIdle(() => setMounted(true), 1200);
  }, [bg.kind]);
  useEffect(() => {
    if (!mounted) return;
    const id = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(id);
  }, [mounted]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div
        className="pointer-events-auto absolute inset-0 transition-opacity duration-[1600ms] ease-out"
        style={{ opacity: shown || lite ? opacity : 0 }}
      >
        {mounted && <Component {...bg.props} />}
        {lite && <div className="lite-wash absolute inset-0" />}
      </div>
      {overlay !== "none" && <div className={cn("absolute inset-0", `overlay-${overlay}`)} />}
      <div className="theme-vignette absolute inset-0" />
      <div className="grain absolute inset-0" />
    </div>
  );
}
