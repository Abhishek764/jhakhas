import Image from "next/image";
import Aurora from "@/components/Aurora";
import Clock from "@/components/Clock";
import NowOnAir from "@/components/NowOnAir";
import PlatformLinks from "@/components/PlatformLinks";
import Player from "@/components/Player";
import { site } from "@/data/site";
import type { Track } from "@/data/types";
import tracksData from "@/data/tracks.json";

const tracks = tracksData as Track[];

export default function Home() {
  return (
    <main className="relative flex min-h-dvh flex-1 flex-col overflow-hidden">
      {/* Add "hero-bg--photo" here once public/bg.webp exists — see globals.css. */}
      <div className="fixed inset-0 -z-10">
        <div className="hero-bg absolute inset-0 bg-cover bg-center bg-no-repeat" />
        {/* React Bits aurora, tinted to the truck-art palette and screened
            over the night gradient so it reads as flowing streetlight haze. */}
        <div className="absolute inset-0 opacity-80 mix-blend-screen">
          <Aurora colorStops={["#e08a17", "#8a3540", "#1f6b52"]} amplitude={1.4} speed={0.7} />
        </div>
        <div className="hero-vignette pointer-events-none absolute inset-0" />
      </div>

      {/* Fixed film grain above everything; pointer-events-none, so inert. */}
      <div className="grain pointer-events-none fixed inset-0 z-50" />

      <header className="absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 px-4 pt-4 sm:px-5 sm:pt-5">
        <Clock />
        <NowOnAir count={tracks.length} />
        <PlatformLinks />
      </header>

      <section className="flex flex-1 flex-col items-center justify-center px-6 pb-10 pt-24">
        <h1>
          <Image
            src="/logo.svg"
            alt={site.name}
            width={930}
            height={480}
            priority
            className="h-auto w-[min(78vw,26rem)] drop-shadow-[0_4px_28px_rgba(0,0,0,0.55)]"
          />
        </h1>
        <p className="mt-5 max-w-[36ch] text-balance text-center text-[15px] leading-relaxed text-white/70">
          {site.tagline}
        </p>
        <div
          aria-hidden="true"
          className="mt-6 h-px w-20 bg-gradient-to-r from-transparent via-marigold/70 to-transparent"
        />
      </section>

      <section className="px-6 pb-8 sm:pb-10">
        <div className="mx-auto w-full max-w-xl">
          <Player tracks={tracks} />
        </div>
      </section>
    </main>
  );
}
