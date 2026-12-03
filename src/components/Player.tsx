"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import LiquidLens from "@/components/LiquidLens";
import type { Track } from "@/data/types";
import { whenIdle } from "@/lib/cover";
import { isLite } from "@/lib/device";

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

/**
 * Audio-only YouTube player. The parent owns which track is current
 * (`index`), so a track list elsewhere on the page can drive it. Colours come
 * from the surrounding ThemeScope's CSS variables.
 */
export default function Player({
  tracks,
  index: rawIndex,
  onIndexChange,
  onPlayingChange,
  playToken = 0,
}: {
  tracks: Track[];
  index: number;
  onIndexChange: (next: number) => void;
  onPlayingChange?: (playing: boolean) => void;
  /** Bump to ask for playback of the current track (e.g. a "Play" button elsewhere). */
  playToken?: number;
}) {
  // Clamp so a stale or bad index from the parent can never crash the deck.
  const index = Math.min(Math.max(0, rawIndex), tracks.length - 1);
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  // SVG-filter refraction in backdrop-filter only renders in Chromium.
  const [lens, setLens] = useState(false);
  useEffect(() => {
    const brands = (navigator as Navigator & { userAgentData?: { brands?: { brand: string }[] } }).userAgentData?.brands;
    setLens(!isLite() && Boolean(brands?.some((b) => /Chromium/i.test(b.brand))));
  }, []);

  const playerRef = useRef<YTPlayer | null>(null);
  const mountRef = useRef<HTMLDivElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  // The YouTube callbacks are registered once; refs keep them current.
  const indexRef = useRef(index);
  indexRef.current = index;
  const loadedRef = useRef(index);
  const onIndexChangeRef = useRef(onIndexChange);
  onIndexChangeRef.current = onIndexChange;
  const onPlayingChangeRef = useRef(onPlayingChange);
  onPlayingChangeRef.current = onPlayingChange;

  const track = tracks[index];

  const setPlayingBoth = useCallback((value: boolean) => {
    setPlaying(value);
    onPlayingChangeRef.current?.(value);
  }, []);

  const step = useCallback(
    (delta: number) => {
      const next = (((indexRef.current + delta) % tracks.length) + tracks.length) % tracks.length;
      onIndexChangeRef.current(next);
    },
    [tracks.length],
  );

  useEffect(() => {
    let cancelled = false;

    // The IFrame API is ~1 MB of YouTube script: fetch it once the page is
    // idle, or straight away if the visitor reaches for the deck first.
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      loadIframeApi().then(build);
    };
    const cancelIdle = whenIdle(start, 2500);
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });

    function build() {
      if (cancelled || !mountRef.current || !window.YT) return;
      const first = tracks[indexRef.current];
      loadedRef.current = indexRef.current;
      playerRef.current = new window.YT.Player(mountRef.current, {
        videoId: first.youtubeId,
        playerVars: {
          controls: 0,
          disablekb: 1,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          start: first.startAt ?? 0,
        },
        events: {
          onReady: (event: { target: YTPlayer }) => {
            if (cancelled) return;
            // The embed restores the viewer's watch-history position; pin it.
            event.target.seekTo(first.startAt ?? 0, true);
            event.target.pauseVideo();
            setReady(true);
          },
          onStateChange: (event: { data: number }) => {
            if (cancelled || !window.YT) return;
            const state = window.YT.PlayerState;
            if (event.data === state.ENDED) step(1);
            else if (event.data === state.PLAYING) setPlayingBoth(true);
            else if (event.data === state.PAUSED) setPlayingBoth(false);
          },
        },
      });
    }

    return () => {
      cancelled = true;
      cancelIdle();
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
      playerRef.current?.destroy();
      playerRef.current = null;
    };
    // Built once per tape; track changes go through loadVideoById below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tracks]);

  // The parent picked a different track: load it (loadVideoById autoplays).
  useEffect(() => {
    const player = playerRef.current;
    if (!ready || !player || loadedRef.current === index) return;
    loadedRef.current = index;
    setPosition(0);
    setDuration(0);
    player.loadVideoById({ videoId: tracks[index].youtubeId, startSeconds: tracks[index].startAt ?? 0 });
    setPlayingBoth(true);
  }, [index, ready, tracks, setPlayingBoth]);

  // Outside "play" request for the track that's already loaded.
  useEffect(() => {
    if (playToken === 0 || !ready) return;
    if (loadedRef.current === index) playerRef.current?.playVideo();
    // Only the token should trigger this; index changes load via the effect above.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playToken, ready]);

  // Poll transport state: the IFrame API has no time-update event.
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

  // The tab title names the song once listening starts, and is restored on leave.
  const baseTitleRef = useRef<string | null>(null);
  const startedRef = useRef(false);
  useEffect(() => {
    if (baseTitleRef.current === null) baseTitleRef.current = document.title;
    if (playing) startedRef.current = true;
    if (!startedRef.current) return;
    document.title = `${track.title} - ${track.artist} | Jhakhas`;
  }, [track, playing]);
  useEffect(
    () => () => {
      if (baseTitleRef.current !== null) document.title = baseTitleRef.current;
    },
    [],
  );

  // Lock screen, headset keys and the OS media panel.
  useEffect(() => {
    if (!("mediaSession" in navigator) || typeof MediaMetadata === "undefined") return;
    navigator.mediaSession.metadata = new MediaMetadata({
      title: track.title,
      artist: track.artist,
      album: "Jhakhas",
      artwork: [{ src: track.cover, sizes: "480x360", type: "image/jpeg" }],
    });
  }, [track]);
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.playbackState = playing ? "playing" : "paused";
  }, [playing]);
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", () => playerRef.current?.playVideo()],
      ["pause", () => playerRef.current?.pauseVideo()],
      ["nexttrack", () => step(1)],
      ["previoustrack", () => step(-1)],
    ];
    for (const [action, handler] of handlers) {
      try {
        session.setActionHandler(action, handler);
      } catch {
        // Older browsers reject actions they do not know.
      }
    }
    return () => {
      for (const [action] of handlers) {
        try {
          session.setActionHandler(action, null);
        } catch {}
      }
    };
  }, [step]);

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

  const seekBy = (delta: number) => {
    const player = playerRef.current;
    if (!player || duration <= 0) return;
    const to = Math.min(duration, Math.max(0, position + delta));
    player.seekTo(to, true);
    setPosition(to);
  };

  return (
    <div className="w-full">
      {lens && <LiquidLens />}
      {/* Clear liquid glass: cover and title, the seek line, then the transport. */}
      <div
        data-playing={playing}
        className={`liquid-glass prism overflow-hidden rounded-[34px] px-5 pb-3 pt-4 sm:px-7${lens ? " lens" : ""}`}
      >
        {/* The video element itself is never shown: this is an audio experience. */}
        <div className="pointer-events-none absolute h-px w-px overflow-hidden opacity-0">
          <div ref={mountRef} />
        </div>

        <div className="flex items-center gap-4">
          <div key={`cover-${track.id}-${index}`} className="now-swap shrink-0">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={track.cover}
              alt=""
              className="h-14 w-14 rounded-[14px] object-cover shadow-[0_6px_18px_var(--shade)] ring-1 ring-white/25"
            />
          </div>
          <div key={`line-${track.id}-${index}`} className="now-swap min-w-0 flex-1">
            <p className="truncate text-[18px] font-semibold leading-tight tracking-[-0.01em] text-white sm:text-[20px]">
              {track.title}
            </p>
            <p className="truncate text-[15px] text-white/70 sm:text-[16px]">{track.artist}</p>
          </div>
          {/* Live waveform: bounces while playing, flat when paused. */}
          <span aria-hidden="true" className="flex h-6 shrink-0 items-center gap-[3px] self-start pt-1">
            {[0.55, 1, 0.7, 0.9, 0.45].map((h, i) => (
              <span
                key={i}
                className="wave-bar w-[3px] origin-center rounded-full bg-white/85"
                data-on={playing}
                style={{ height: `${h * 100}%`, animationDelay: `${i * -0.18}s` }}
              />
            ))}
          </span>
        </div>

        <div className="mt-3.5 flex items-center gap-3">
          <span className="w-10 shrink-0 text-[13px] tabular-nums text-white/75">{formatTime(position)}</span>
          <div
            ref={barRef}
            role="slider"
            aria-label="Seek"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(progress)}
            aria-valuetext={`${formatTime(position)} of ${formatTime(duration)}`}
            tabIndex={0}
            className="group/bar relative h-5 flex-1 cursor-pointer"
            onPointerDown={(e) => seekFromPointer(e.clientX)}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") seekBy(5);
              else if (e.key === "ArrowLeft") seekBy(-5);
            }}
          >
            <div className="glass-track absolute inset-x-0 top-1/2 h-[5px] -translate-y-1/2 overflow-hidden rounded-full">
              <div
                className="rainbow-fill h-full w-full origin-left rounded-full"
                style={{ transform: `scaleX(${progress / 100})` }}
              />
            </div>
            <div
              className="glass-knob absolute top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-transform duration-200 group-hover/bar:scale-110"
              style={{ left: `${progress}%` }}
            />
          </div>
          <span className="w-10 shrink-0 text-right text-[13px] tabular-nums text-white/75">{formatTime(duration)}</span>
        </div>

        <div className="mt-1.5 flex items-center justify-center gap-8 sm:gap-12">
          <button
            type="button"
            aria-label="Previous track"
            onClick={() => step(-1)}
            className="grid h-11 w-11 place-items-center rounded-full text-white/90 transition-[background-color,transform] duration-200 hover:bg-white/12 active:scale-90"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M11 6v12L2.5 12zM21.5 6v12L13 12z" />
            </svg>
          </button>
          <button
            type="button"
            aria-label={ready ? (playing ? "Pause" : "Play") : "Tuning, please wait"}
            aria-pressed={playing}
            disabled={!ready}
            onClick={togglePlay}
            className="glass-ring relative isolate grid h-14 w-14 place-items-center rounded-full text-white transition-transform duration-200 hover:scale-105 active:scale-90 disabled:cursor-wait disabled:opacity-60"
          >
            <span aria-hidden="true" className="pearl-halo" />
            {playing ? (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <rect x="6" y="5" width="4" height="14" rx="1.2" />
                <rect x="14" y="5" width="4" height="14" rx="1.2" />
              </svg>
            ) : (
              <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="translate-x-[1px]">
                <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10-6.5a1 1 0 0 0 0-1.72l-10-6.5A1 1 0 0 0 8 5.5z" />
              </svg>
            )}
          </button>
          <button
            type="button"
            aria-label="Next track"
            onClick={() => step(1)}
            className="grid h-11 w-11 place-items-center rounded-full text-white/90 transition-[background-color,transform] duration-200 hover:bg-white/12 active:scale-90"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M13 6v12l8.5-6zM2.5 6v12L11 12z" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
