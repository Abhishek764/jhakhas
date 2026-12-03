import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Category, SubCategory } from "@/data/categories";
import type { Track } from "@/data/types";
import localTracks from "@/data/tracks.json";

type TapeFile = { tracks: Track[]; playlistId?: string; playlistTitle?: string };

const CATALOG_DIR = path.join(process.cwd(), "src", "data", "catalog");

const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

/**
 * Drops the artist from a "Song - Artist" or "Artist - Song" title when it
 * is already the track's artist (older catalog files kept both).
 */
function tidyTitle(track: Track): Track {
  const m = track.title.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  if (!m) return track;
  const artist = norm(track.artist);
  if (!artist) return track;
  const [, left, right] = m;
  const has = (side: string) => {
    const n = norm(side);
    return n.length > 1 && (n === artist || artist.includes(n) || n.includes(artist));
  };
  if (has(right)) return { ...track, title: left.trim() };
  if (has(left)) return { ...track, title: right.trim() };
  return track;
}

async function readTapeFile(category: Category, sub: SubCategory): Promise<Track[]> {
  try {
    const raw = await readFile(path.join(CATALOG_DIR, category.slug, `${sub.slug}.json`), "utf8");
    const data = JSON.parse(raw) as TapeFile;
    return Array.isArray(data.tracks) ? data.tracks.map(tidyTitle) : [];
  } catch {
    return [];
  }
}

/**
 * The Top 50 for one sub-category, or an empty list if it hasn't been built
 * yet. Tapes are ranked by YouTube views when the catalog is built; a local
 * tape (source: "local") adds tracks.json after its catalog songs.
 */
export async function loadTape(category: Category, sub: SubCategory): Promise<Track[]> {
  const built = await readTapeFile(category, sub);
  if (sub.source !== "local") return built.slice(0, 50);
  const seen = new Set(built.map((t) => t.youtubeId));
  const own = (localTracks as Track[]).filter((t) => !seen.has(t.youtubeId));
  return [...built, ...own].slice(0, 50);
}

export type TapeSummary = { count: number; covers: string[] };

/** Track count and a few covers for each sub-category of a category. */
export async function summarise(category: Category): Promise<Record<string, TapeSummary>> {
  const entries = await Promise.all(
    category.subs.map(async (sub) => {
      const tracks = await loadTape(category, sub);
      return [sub.slug, { count: tracks.length, covers: tracks.slice(0, 3).map((t) => t.cover) }] as const;
    }),
  );
  return Object.fromEntries(entries);
}
