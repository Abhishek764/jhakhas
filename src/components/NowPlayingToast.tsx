"use client";

import { useEffect, useState } from "react";
import type { Track } from "@/data/types";
import { smallCover } from "@/lib/cover";

/**
 * A card that rises above the docked deck whenever the song changes, so the
 * change is announced even when the track list is scrolled away. It stays a
 * few seconds and then leaves; screen readers hear it through a live region.
 */
export default function NowPlayingToast({
  track,
  position,
  total,
  show,
}: {
  track: Track;
  position: number;
  total: number;
  /** Changes on every announced track change; 0 means stay quiet. */
  show: number;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (show === 0) return;
    setVisible(true);
    const id = window.setTimeout(() => setVisible(false), 3600);
    return () => window.clearTimeout(id);
  }, [show]);

  return (
    <div aria-live="polite" className="pointer-events-none mb-2 flex justify-center">
      {visible && (
        <div
          key={show}
          className="now-toast liquid-glass flex max-w-full items-center gap-3 rounded-full py-1.5 pl-1.5 pr-5"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={smallCover(track.cover)}
            alt=""
            className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-(--t-accent)"
          />
          <span className="min-w-0">
            <span className="block text-[12.5px] text-(--t-accent)">
              Now playing, {position} of {total}
            </span>
            <span className="block truncate text-[14px] font-semibold leading-tight text-white">
              {track.title}
              <span className="font-normal text-white/60"> by {track.artist}</span>
            </span>
          </span>
        </div>
      )}
    </div>
  );
}
