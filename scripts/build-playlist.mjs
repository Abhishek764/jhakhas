#!/usr/bin/env node
/**
 * Generates src/data/tracks.json from a YouTube playlist and downloads each
 * cover into public/covers/.
 *
 * Usage:
 *   npm run playlist -- "https://www.youtube.com/playlist?list=PL..."
 *   npm run playlist -- PL...                 # bare playlist id
 *   npm run playlist -- --ids abc123,def456   # explicit video ids
 *
 * No API key: playlist pages are scraped for ytInitialData, and per-video
 * titles/authors come from the public oEmbed endpoint.
 */

import { mkdir, writeFile } from "node:fs/promises";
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
  const idsFlag = args.indexOf("--ids");
  if (idsFlag !== -1) {
    const raw = args[idsFlag + 1];
    if (!raw) throw new Error("--ids needs a comma-separated list of video ids");
    return { videoIds: raw.split(",").map((s) => s.trim()).filter(Boolean) };
  }
  const target = args.find((a) => !a.startsWith("--"));
  if (!target) {
    throw new Error(
      'Pass a playlist URL or id, or --ids a,b,c. Example:\n  npm run playlist -- "https://www.youtube.com/playlist?list=PLxxxx"',
    );
  }
  const match = target.match(/[?&]list=([^&]+)/);
  return { playlistId: match ? match[1] : target };
}

async function fetchPlaylistVideoIds(playlistId) {
  const url = `https://www.youtube.com/playlist?list=${encodeURIComponent(playlistId)}&hl=en`;
  const res = await fetch(url, { headers: { "user-agent": UA, "accept-language": "en-US,en" } });
  if (!res.ok) throw new Error(`playlist fetch failed: ${res.status} ${res.statusText}`);
  const html = await res.text();

  // ytInitialData embeds every entry as playlistVideoRenderer -> videoId.
  const ids = [];
  const seen = new Set();
  for (const m of html.matchAll(/"playlistVideoRenderer":\{"videoId":"([\w-]{11})"/g)) {
    if (!seen.has(m[1])) {
      seen.add(m[1]);
      ids.push(m[1]);
    }
  }
  if (ids.length === 0) {
    // Fall back to any videoId on the page (handles layout changes).
    for (const m of html.matchAll(/"videoId":"([\w-]{11})"/g)) {
      if (!seen.has(m[1])) {
        seen.add(m[1]);
        ids.push(m[1]);
      }
    }
  }
  if (ids.length === 0) {
    throw new Error(
      "No video ids found. The playlist may be private, or YouTube changed its markup — use --ids as a fallback.",
    );
  }
  return ids;
}

/** Noise words music channels bolt onto upload titles. */
const NOISE = "full|official|video|songs?|audio|hd|4k|8k|lyrics?|lyrical|remix|jukebox|hq";

/** Strips the decoration Indian music uploads pile into video titles. */
function cleanTitle(rawTitle) {
  let t = rawTitle;
  // Bracketed noise: "(Full Video)", "[Official Song]"
  t = t.replace(new RegExp(`\\((?:[^()]*(?:${NOISE})[^()]*)\\)`, "gi"), " ");
  t = t.replace(new RegExp(`\\[(?:[^\\[\\]]*(?:${NOISE})[^\\[\\]]*)\\]`, "gi"), " ");
  // Everything after a pipe is channel/credit boilerplate.
  t = t.replace(/\|.*$/, " ");
  // Dash-separated noise tail: "Song Name - Full Lyrical Video"
  t = t.replace(new RegExp(`\\s*[-–—]\\s*(?:${NOISE})\\b.*$`, "i"), " ");
  // Bare trailing noise with no separator: "Song Name Full Lyrical Video"
  t = t.replace(new RegExp(`\\s+(?:${NOISE})(?:\\s+(?:${NOISE}))*\\s*$`, "i"), " ");
  // Leading/trailing decorative glyphs and stray punctuation (☞, ❤️, ♪, «).
  // \p{M} keeps Devanagari combining vowel marks, which end many titles.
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
    rawTitle: data.title ?? videoId,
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
    const res = await fetch(url, { headers: { "user-agent": UA } });
    if (!res.ok || !res.body) continue;
    const dest = path.join(COVERS_DIR, `${videoId}.jpg`);
    await pipeline(Readable.fromWeb(res.body), createWriteStream(dest));
    return `/covers/${videoId}.jpg`;
  }
  return null;
}

async function main() {
  const { playlistId, videoIds: explicitIds } = parseArgs(process.argv);
  const videoIds = explicitIds ?? (await fetchPlaylistVideoIds(playlistId));
  console.log(`Found ${videoIds.length} video(s).`);

  await mkdir(COVERS_DIR, { recursive: true });

  const tracks = [];
  for (const [i, videoId] of videoIds.entries()) {
    const meta = await fetchMeta(videoId);
    if (!meta) {
      console.warn(`  [${i + 1}/${videoIds.length}] ${videoId} — unavailable, skipped`);
      continue;
    }
    const cover = (await downloadCover(videoId)) ?? "/covers/placeholder.svg";
    tracks.push({
      id: videoId,
      youtubeId: videoId,
      title: meta.title,
      artist: meta.artist,
      cover,
    });
    console.log(`  [${i + 1}/${videoIds.length}] ${meta.title} — ${meta.artist}`);
  }

  if (tracks.length === 0) throw new Error("No playable tracks resolved; nothing written.");

  await writeFile(OUT_FILE, `${JSON.stringify(tracks, null, 2)}\n`, "utf8");
  console.log(`\nWrote ${tracks.length} track(s) to src/data/tracks.json`);
}

main().catch((err) => {
  console.error(`\nError: ${err.message}`);
  process.exit(1);
});
