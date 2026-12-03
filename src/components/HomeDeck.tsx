"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import NowPlayingToast from "@/components/NowPlayingToast";
import Player from "@/components/Player";
import type { Track } from "@/data/types";

/**
 * The lobby's own deck, docked at the bottom like a radio left on in the
 * shop: what's viral on Reels across every vibe, playable without picking.
 */
export default function HomeDeck({ tracks }: { tracks: Track[] }) {
  const [index, setIndex] = useState(0);
  const [announce, setAnnounce] = useState(0);
  const startedRef = useRef(false);

  const change = useCallback((i: number) => {
    startedRef.current = true;
    setIndex(i);
  }, []);

  const onPlaying = useCallback((playing: boolean) => {
    if (playing) startedRef.current = true;
  }, []);

  useEffect(() => {
    if (startedRef.current) setAnnounce((n) => n + 1);
  }, [index]);

  if (tracks.length === 0) return null;
  const current = Math.min(index, tracks.length - 1);

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-3 sm:px-6 sm:pb-5">
      <div className="mx-auto w-full max-w-[36rem]">
        <NowPlayingToast track={tracks[current]} position={current + 1} total={tracks.length} show={announce} />
        <Player tracks={tracks} index={current} onIndexChange={change} onPlayingChange={onPlaying} />
      </div>
    </div>
  );
}
