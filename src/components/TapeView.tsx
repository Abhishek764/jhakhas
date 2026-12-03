"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { useLenis } from "lenis/react";
import NowPlayingToast from "@/components/NowPlayingToast";
import Player from "@/components/Player";
import ScrollReveal from "@/components/ScrollReveal";
import { ShimmerButton } from "@/components/magicui/shimmer-button";
import type { Track } from "@/data/types";
import { smallCover } from "@/lib/cover";
import { cn } from "@/lib/utils";

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });

/** Three bouncing bars beside the track that's playing. */
function Equalizer({ active }: { active: boolean }) {
  return (
    <span aria-hidden="true" className="flex h-3.5 items-end gap-[2px]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={cn(
            "w-[3px] origin-bottom rounded-full bg-(--t-accent)",
            active ? "animate-[eq_0.9s_ease-in-out_infinite] motion-reduce:animate-none" : "h-1",
          )}
          style={active ? { height: "100%", animationDelay: `${i * -0.25}s` } : undefined}
        />
      ))}
    </span>
  );
}

/**
 * A sub-category's Top 50: a hero (the page's `intro` plus Play and
 * Shuffle), the track list as its own section, and the player docked to the
 * bottom of the screen. Picking a row plays it.
 */
export default function TapeView({ tracks, intro }: { tracks: Track[]; intro: ReactNode }) {
  // Callers only render a tape that has songs, but never hand Player an empty list.
  const empty = tracks.length === 0;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [playToken, setPlayToken] = useState(0);
  // Bumped on every song change once listening has begun; drives the toast.
  const [announce, setAnnounce] = useState(0);
  const startedRef = useRef(false);
  const listRef = useRef<HTMLOListElement | null>(null);
  const lenis = useLenis();

  const playAt = useCallback((i: number) => {
    startedRef.current = true;
    setIndex(i);
    setPlayToken((t) => t + 1);
  }, []);

  const changeIndex = useCallback((i: number) => {
    startedRef.current = true;
    setIndex(i);
  }, []);

  useEffect(() => {
    if (playing) startedRef.current = true;
  }, [playing]);

  // A new song: announce it, and bring its row into view if it scrolled off.
  useEffect(() => {
    if (!startedRef.current) return;
    setAnnounce((n) => n + 1);
    const row = listRef.current?.children[index] as HTMLElement | undefined;
    if (!row) return;
    const rect = row.getBoundingClientRect();
    const dock = 250;
    if (rect.top >= 72 && rect.bottom <= window.innerHeight - dock) return;
    const offset = -Math.round(window.innerHeight * 0.4);
    if (lenis) lenis.scrollTo(row, { offset, duration: 1.1 });
    else row.scrollIntoView({ block: "center" });
    // Only a change of song should scroll; lenis is stable for the page.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const shuffle = useCallback(() => {
    if (tracks.length === 0) return;
    playAt(Math.floor(Math.random() * tracks.length));
  }, [playAt, tracks.length]);

  if (empty) return null;

  return (
    <>
      <section className="flex min-h-[70dvh] flex-col justify-center pb-10 pt-10">
      {intro}
      <div className="mt-8 flex flex-wrap items-center gap-3">
        <ShimmerButton
          onClick={() => playAt(playing ? index : 0)}
          background="var(--t-accent)"
          shimmerColor="#ffffff"
          className="border-white/20 px-7 py-3.5 text-[15px] font-semibold text-(--t-on-accent) shadow-[0_10px_40px_-10px_var(--t-accent)]"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="mr-2">
            <path d="M8 5v14l11-7z" />
          </svg>
          Play Top {tracks.length}
        </ShimmerButton>
        <button
          type="button"
          onClick={shuffle}
          className="glass-chip inline-flex items-center gap-2 rounded-full px-5 py-3.5 text-[14px] font-medium text-white/85 transition hover:bg-white/10 hover:text-white active:scale-[0.97]"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M16 3h5v5M4 20 21 3M21 16v5h-5M15 15l6 6M4 4l5 5" />
          </svg>
          Shuffle
        </button>
      </div>
      </section>

      <section aria-label="Tracklist" className="pb-16">
      <ScrollReveal>
        <ol ref={listRef} className="flex flex-col gap-1.5">
          {tracks.map((track, i) => {
            const current = i === index;
            return (
              <li key={`${track.id}-${i}`} data-reveal>
                <button
                  type="button"
                  onClick={() => playAt(i)}
                  aria-current={current ? "true" : undefined}
                  className={cn(
                    "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-[background-color,transform] duration-300 sm:gap-4 sm:px-4",
                    current
                      ? "theme-glass ring-1 ring-(--t-accent)/40"
                      : "hover:bg-white/[0.06] active:scale-[0.995]",
                  )}
                >
                  <span className="w-7 shrink-0 text-right text-[13px] tabular-nums text-white/45">
                    {current ? <Equalizer active={playing} /> : String(i + 1).padStart(2, "0")}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={smallCover(track.cover)}
                    alt=""
                    loading={i < 6 ? "eager" : "lazy"}
                    fetchPriority={i === 0 ? "high" : undefined}
                    className="h-11 w-11 shrink-0 rounded-md object-cover ring-1 ring-white/10"
                  />
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-[14.5px] font-medium", current && "text-(--t-accent)")}>
                      {track.title}
                    </span>
                    <span className="block truncate text-[12.5px] text-white/50">{track.artist}</span>
                  </span>
                  {track.views ? (
                    <span className="hidden shrink-0 text-[12.5px] tabular-nums text-white/45 sm:block">
                      {compact.format(track.views)} views
                    </span>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ol>
      </ScrollReveal>
      </section>

      {/* Docked deck; the page leaves room for it at the bottom. */}
      <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-3 sm:px-6 sm:pb-5">
        <div className="mx-auto w-full max-w-[36rem]">
          <NowPlayingToast
            track={tracks[Math.min(index, tracks.length - 1)]}
            position={Math.min(index, tracks.length - 1) + 1}
            total={tracks.length}
            show={announce}
          />
          <Player
            tracks={tracks}
            index={index}
            onIndexChange={changeIndex}
            onPlayingChange={setPlaying}
            playToken={playToken}
          />
        </div>
      </div>
    </>
  );
}
