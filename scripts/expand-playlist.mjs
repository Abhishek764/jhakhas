#!/usr/bin/env node
/**
 * Expands src/data/tracks.json with videos from more YouTube playlists,
 * keeping the tracks already in the file. Uses the same no-API-key approach
 * as build-playlist.mjs: playlist pages are scraped for video ids (the
 * current lockupViewModel markup), titles/authors come from oEmbed.
 *
 * Usage:
 *   node scripts/expand-playlist.mjs PLxxxx [PLyyyy ...] [--target 100]
 *
 * The tape grows to --target tracks total (existing ones stay first).
 */

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..");
const COVERS_DIR = path.join(ROOT, "public", "covers");
const OUT_FILE = path.join(ROOT, "src", "data", "tracks.json");

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";

function parseArgs(argv) {
  const args = argv.slice(2);
  const targetFlag = args.indexOf("--target");
  const target = targetFlag !== -1 ? Number(args[targetFlag + 1]) : 100;
  const playlists = args.filter((a, i) => !a.startsWith("--") && (targetFlag === -1 || i !== targetFlag + 1));
  if (playlists.length === 0) {
    throw new Error("Pass at least one playlist URL or id. Example:\n  node scripts/expand-playlist.mjs PLxxxx --target 100");
  }
  return {
    target,
    playlistIds: playlists.map((p) => p.match(/[?&]list=([^&]+)/)?.[1] ?? p),
  };
}

/**
 * Playlist pages render entries as lockupViewModel blocks whose thumbnail
 * URLs carry the video id. Returns ids in playlist order.
 */
async function fetchPlaylistVideoIds(playlistId) {
  const url = `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}&hl=en`;
  const res = await fetch(url, { headers: { "user-agent": UA, "accept-language": "en-US,en" } });
  if (!res.ok) throw new Error(`playlist fetch failed: ${res.status} ${res.statusText}`);
  const html = await res.text();

  const ids = [];
  const seen = new Set();
  const lockup = /"lockupViewModel":\{[\s\S]{0,800}?\/vi\/([\w-]{11})\//g;
  for (const m of html.matchAll(lockup)) {
    if (!seen.has(m[1])) {
      seen.add(m[1]);
      ids.push(m[1]);
    }
  }
  if (ids.length === 0) {
    // Older markup fallback: playlistVideoRenderer entries.
    for (const m of html.matchAll(/"playlistVideoRenderer":\{"videoId":"([\w-]{11})"/g)) {
      if (!seen.has(m[1])) {
        seen.add(m[1]);
        ids.push(m[1]);
      }
    }
  }
  return ids;
}

/** Same noise-word cleanup as build-playlist.mjs. */
const NOISE = "full|official|video|songs?|audio|hd|4k|8k|lyrics?|lyrical|remix|jukebox|hq";

function cleanTitle(rawTitle) {
  let t = rawTitle;
  t = t.replace(new RegExp(`\\((?:[^()]*(?:${NOISE})[^()]*)\\)`, "gi"), " ");
  t = t.replace(new RegExp(`\\[(?:[^\\[\\]]*(?:${NOISE})[^\\[\\]]*)\\]`, "gi"), " ");
  t = t.replace(/\|.*$/, " ");
  t = t.replace(new RegExp(`\\s*[-–—]\\s*(?:${NOISE})\\b.*$`, "i"), " ");
  t = t.replace(new RegExp(`\\s+(?:${NOISE})(?:\\s+(?:${NOISE}))*\\s*$`, "i"), " ");
  t = t.replace(/^[^\p{L}\p{N}(]+/u, "");
  t = t.replace(/[^\p{L}\p{N}\p{M})]+$/u, "");
  t = t.replace(/\s{2,}/g, " ").trim();
  return t || rawTitle.trim();
}

async function fetchMeta(videoId) {
  const url = `https://www.youtube.com/oembed?url=${encodeURIComponent(
    `https://www.youtube.com/watch?v=${videoId}`,
  )}&format=json`;
  const res = await fetch(url, { headers: { "user-agent": UA } });
  if (!res.ok) return null; // private / removed / region-blocked
  const data = await res.json();
  return {
    title: cleanTitle(data.title ?? videoId),
    artist: data.author_name ?? "Unknown",
  };
}

async function downloadCover(videoId) {
  const candidates = [
    `https://i.ytimg.com/vi/${videoId}/maxresdefault.jpg`,
    `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
  ];
  for (const url of candidates) {
    try {
      const res = await fetch(url, { headers: { "user-agent": UA } });
      if (!res.ok || !res.body) continue;
      const dest = path.join(COVERS_DIR, `${videoId}.jpg`);
      await pipeline(Readable.fromWeb(res.body), createWriteStream(dest));
      return `/covers/${videoId}.jpg`;
    } catch {
      continue;
    }
  }
  return null;
}

async function main() {
  const { target, playlistIds } = parseArgs(process.argv);
  const existing = JSON.parse(await readFile(OUT_FILE, "utf8"));
  const known = new Set(existing.map((t) => t.youtubeId));
  console.log(`Tape currently has ${existing.length} track(s); target is ${target}.`);

  await mkdir(COVERS_DIR, { recursive: true });

  const candidates = [];
  for (const playlistId of playlistIds) {
    const ids = await fetchPlaylistVideoIds(playlistId);
    console.log(`Playlist ${playlistId}: ${ids.length} video(s).`);
    for (const id of ids) {
      if (!known.has(id)) {
        known.add(id);
        candidates.push(id);
      }
    }
  }
  console.log(`${candidates.length} new candidate(s) after dedupe.`);

  const added = [];
  for (const [i, videoId] of candidates.entries()) {
    if (existing.length + added.length >= target) break;
    const meta = await fetchMeta(videoId);
    if (!meta) {
      console.warn(`  [${i + 1}/${candidates.length}] ${videoId} — unavailable, skipped`);
      continue;
    }
    const cover = (await downloadCover(videoId)) ?? "/covers/placeholder.svg";
    added.push({
      id: videoId,
      youtubeId: videoId,
      title: meta.title,
      artist: meta.artist,
      cover,
    });
    console.log(`  [${i + 1}/${candidates.length}] + ${meta.title} — ${meta.artist}`);
  }

  const tracks = [...existing, ...added];
  await writeFile(OUT_FILE, `${JSON.stringify(tracks, null, 2)}\n`, "utf8");
  console.log(`\nWrote ${tracks.length} track(s) to src/data/tracks.json`);
}

main().catch((err) => {
  console.error(`\nError: ${err.message}`);
  process.exit(1);
});
