"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Track } from "@/data/types";

type YTPlayer = {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead: boolean) => void;
  loadVideoById: (options: { videoId: string; startSeconds?: number }) => void;
  getCurrentTime: () => number;
  getDuration: () => number;
  destroy: () => void;
};

declare global {
  interface Window {
    YT?: {
      Player: new (el: HTMLElement | string, options: Record<string, unknown>) => YTPlayer;
      PlayerState: { ENDED: number; PLAYING: number; PAUSED: number };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

const IFRAME_API_SRC = "https://www.youtube.com/iframe_api";

/** Loads the YouTube IFrame API once, shared across mounts. */
let apiPromise: Promise<void> | null = null;
function loadIframeApi(): Promise<void> {
  if (apiPromise) return apiPromise;
  apiPromise = new Promise<void>((resolve) => {
    if (window.YT?.Player) {
      resolve();
      return;
    }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve();
    };
    if (!document.querySelector(`script[src="${IFRAME_API_SRC}"]`)) {
      const script = document.createElement("script");
      script.src = IFRAME_API_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
  });
  return apiPromise;
}

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

export default function Player({ tracks }: { tracks: Track[] }) {
  const [index, setIndex] = useState(0);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);

  const playerRef = useRef<YTPlayer | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  // Kept in a ref so the onStateChange handler always advances from the
  // current track without being re-registered on every index change.
  const indexRef = useRef(0);
  indexRef.current = index;

  const track = tracks[index];

  // Start somewhere random so two people opening the site hear different songs.
  useEffect(() => {
    setIndex(Math.floor(Math.random() * tracks.length));
  }, [tracks.length]);

  const goTo = useCallback(
    (next: number) => {
      const wrapped = ((next % tracks.length) + tracks.length) % tracks.length;
      setIndex(wrapped);
      setPosition(0);
      setDuration(0);
      const player = playerRef.current;
      if (player) {
        player.loadVideoById({
          videoId: tracks[wrapped].youtubeId,
          startSeconds: tracks[wrapped].startAt ?? 0,
        });
        setPlaying(true);
      }
    },
    [tracks],
  );

  useEffect(() => {
    let cancelled = false;

    loadIframeApi().then(() => {
      if (cancelled || !mountRef.current || !window.YT) return;
      playerRef.current = new window.YT.Player(mountRef.current, {
        videoId: tracks[indexRef.current].youtubeId,
        playerVars: {
          controls: 0,
          disablekb: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          start: tracks[indexRef.current].startAt ?? 0,
        },
        events: {
          onReady: (event: { target: YTPlayer }) => {
            if (cancelled) return;
            // The embed restores the viewer's watch-history position for a
            // video; pin it to our own start point instead.
            event.target.seekTo(tracks[indexRef.current].startAt ?? 0, true);
            event.target.pauseVideo();
            setReady(true);
          },
          onStateChange: (event: { data: number }) => {
            if (cancelled || !window.YT) return;
            const state = window.YT.PlayerState;
            if (event.data === state.ENDED) goTo(indexRef.current + 1);
            else if (event.data === state.PLAYING) setPlaying(true);
            else if (event.data === state.PAUSED) setPlaying(false);
          },
        },
      });
    });

    return () => {
      cancelled = true;
      playerRef.current?.destroy();
      playerRef.current = null;
    };
    // Built once; track changes go through loadVideoById.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll transport state — the IFrame API exposes no time-update event.
  useEffect(() => {
    if (!ready) return;
    const id = window.setInterval(() => {
      const player = playerRef.current;
      if (!player) return;
      setPosition(player.getCurrentTime());
      setDuration(player.getDuration());
    }, 250);
    return () => window.clearInterval(id);
  }, [ready]);

  const togglePlay = useCallback(() => {
    const player = playerRef.current;
    if (!player) return;
    if (playing) player.pauseVideo();
    else player.playVideo();
  }, [playing]);

  const seekFromPointer = useCallback(
    (clientX: number) => {
      const bar = barRef.current;
      const player = playerRef.current;
      if (!bar || !player || duration <= 0) return;
      const rect = bar.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
      player.seekTo(ratio * duration, true);
      setPosition(ratio * duration);
    },
    [duration],
  );

  const progress = duration > 0 ? (position / duration) * 100 : 0;

  const boardLine = (
    <>
      {track.title} <span className="text-white/35">/</span> {track.artist}
    </>
  );

  return (
    <div className="w-full max-w-xl">
      {/*
       * One molded glass slab: destination board on top (route-sign marquee,
       * scrolling only while the tape plays; content duplicated so the -50%
       * translate loops seamlessly), transport deck below.
       */}
      <div className="glass overflow-hidden rounded-2xl">
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-2.5">
          <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.2em] text-white/40">
            Now playing
          </span>
          <div className="marquee min-w-0 flex-1">
            <div
              className="marquee-track animate-marquee font-mono text-[12.5px] uppercase tracking-[0.08em] text-marigold"
              style={{ animationPlayState: playing ? "running" : "paused" }}
            >
              <span>{boardLine}</span>
              <span aria-hidden="true">{boardLine}</span>
            </div>
          </div>
        </div>

        <div className="relative flex items-center gap-3 p-3 pr-4 sm:gap-4 sm:p-4 sm:pr-5">
        {/* The video element itself is never shown — this is an audio experience. */}
        <div className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0">
          <div ref={mountRef} />
        </div>

        <div className="relative h-14 w-14 shrink-0 sm:h-20 sm:w-20">
          <div
            className="h-full w-full animate-[spin_8s_linear_infinite] overflow-hidden rounded-full shadow-[0_6px_20px_rgba(0,0,0,0.5)] ring-1 ring-white/15 motion-reduce:animate-none"
            style={{ animationPlayState: playing ? "running" : "paused" }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={track.cover}
              alt={`${track.title} artwork`}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/70 ring-2 ring-white/40" />
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-[14px] font-semibold leading-snug sm:text-[15px]">{track.title}</p>
          <p className="truncate text-[12.5px] text-white/60 sm:text-[13px]">{track.artist}</p>

          <div className="mt-2.5">
            <div
              ref={barRef}
              role="slider"
              aria-label="Seek"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={Math.round(progress)}
              tabIndex={0}
              className="group/bar relative h-2.5 w-full cursor-pointer"
              onPointerDown={(e) => seekFromPointer(e.clientX)}
              onKeyDown={(e) => {
                const player = playerRef.current;
                if (!player || duration <= 0) return;
                if (e.key === "ArrowRight") player.seekTo(Math.min(duration, position + 5), true);
                else if (e.key === "ArrowLeft") player.seekTo(Math.max(0, position - 5), true);
              }}
            >
              <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-marigold" style={{ width: `${progress}%` }} />
              </div>
              <div
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-marigold opacity-0 shadow transition-opacity group-hover/bar:opacity-100"
                style={{ left: `${progress}%` }}
              />
            </div>
            <div className="mt-1.5 whitespace-nowrap text-left font-mono text-[11px] tabular-nums text-white/50">
              {formatTime(position)} / {formatTime(duration)}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous track"
            onClick={() => goTo(index - 1)}
            className="grid h-9 w-9 place-items-center rounded-full text-white/70 transition duration-200 hover:bg-white/10 hover:text-white active:scale-90"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M6 6h2v12H6zm3.5 6l8.5 6V6z" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={ready ? (playing ? "Pause" : "Play") : "Tuning, please wait"}
            aria-pressed={playing}
            disabled={!ready}
            onClick={togglePlay}
            className="grid h-11 w-11 place-items-center rounded-full bg-marigold text-ink shadow-[0_4px_16px_rgba(255,194,71,0.35)] transition duration-200 hover:bg-[#ffd06b] active:scale-90 disabled:cursor-wait disabled:opacity-50 disabled:shadow-none"
          >
            {playing ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M6 5h4v14H6zm8 0h4v14h-4z" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M8 5v14l11-7z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            aria-label="Next track"
            onClick={() => goTo(index + 1)}
            className="grid h-9 w-9 place-items-center rounded-full text-white/70 transition duration-200 hover:bg-white/10 hover:text-white active:scale-90"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M16 6h2v12h-2zm-2 6L5.5 6v12z" />
            </svg>
          </button>
        </div>
        </div>
      </div>

      <p className="mt-3 text-center font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
        Audio streams from YouTube Music
        <span className="hidden sm:inline">, covers from YouTube</span>
      </p>
    </div>
  );
}
