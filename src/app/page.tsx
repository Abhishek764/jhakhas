import Image from "next/image";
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
    <main className="relative flex min-h-dvh flex-1 flex-col items-center justify-between overflow-hidden">
      {/* Add "hero-bg--photo" here once public/bg.webp exists — see globals.css. */}
      <div className="hero-bg fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat">
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/10 via-transparent to-black/40" />
      </div>

      <Clock />
      <NowOnAir count={tracks.length} />
      <PlatformLinks />

      <div className="mt-[14vh] flex flex-col items-center px-6">
        <h1>
          <Image
            src="/logo.svg"
            alt={site.name}
            width={930}
            height={480}
            priority
            className="h-auto w-[60vw] max-w-md drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)]"
          />
        </h1>
        <p className="mt-4 max-w-sm text-center text-sm text-white/70 drop-shadow-[0_1px_6px_rgba(0,0,0,0.6)]">
          {site.tagline}
        </p>
      </div>

      <div className="mb-[8vh] flex w-full justify-center px-6">
        <div className="w-full max-w-xl">
          <Player tracks={tracks} />
        </div>
      </div>
    </main>
  );
}
