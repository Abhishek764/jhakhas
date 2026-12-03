#!/usr/bin/env node
/**
 * Fills src/data/catalog/<category>/<sub>.json for every sub-category in
 * src/data/categories.ts that has a `query`.
 *
 * For each one it searches YouTube for playlists made for that vibe, pools
 * every song from the best few, merges repeats (keeping the upload with the
 * most views), ranks the pool by YouTube view count and keeps the top 50.
 * Titles are cleaned and long jukebox/mashup uploads dropped. Covers are
 * YouTube's own thumbnails, so nothing is downloaded. A sub-category with
 * `playlists` (hand-picked ids) takes those songs first and searches only
 * for what they leave short.
 *
 * Usage:
 *   npm run catalog                       # only sub-categories with no file yet
 *   npm run catalog -- --force            # rebuild everything
 *   npm run catalog -- villain-era        # one category
 *   npm run catalog -- villain-era/jatt-mode
 *
 * No API key: search and playlist pages are scraped for ytInitialData.
 */

import { mkdir, writeFile, access } from "node:fs/promises";
import path from "node:path";
import { categories } from "../src/data/categories.ts";
import { parseUpload } from "./parse-title.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const OUT_DIR = path.join(ROOT, "src", "data", "catalog");
const LIMIT = 50;
const MIN_PLAYLIST = 25;
const CONCURRENCY = 2;

const UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36";

/** Fetch with retries: YouTube drops connections when hit in bursts. */
async function getPage(url, attempts = 4) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, {
        headers: { "user-agent": UA, "accept-language": "en-US,en" },
        signal: AbortSignal.timeout(20_000),
      });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
      return await res.text();
    } catch (err) {
      if (i >= attempts) throw new Error(`${err.message} (${url})`);
      await new Promise((r) => setTimeout(r, 1500 * i));
    }
  }
}

/** YouTube ships ytInitialData either as a JSON script tag or a JS assignment. */
function initialData(html) {
  const m =
    html.match(/<script id="yt-initial-data"[^>]*>(.*?)<\/script>/s) ??
    html.match(/var ytInitialData = (\{.*?\});<\/script>/s);
  if (!m) throw new Error("ytInitialData not found (consent wall or markup change)");
  return JSON.parse(m[1]);
}

function collect(node, key, out = []) {
  if (!node || typeof node !== "object") return out;
  if (node[key]) out.push(node[key]);
  for (const k in node) collect(node[k], key, out);
  return out;
}

async function searchPlaylists(query) {
  // sp=EgIQAw== filters search results to playlists.
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}&sp=EgIQAw%3D%3D&hl=en`;
  const data = initialData(await getPage(url));
  return collect(data, "lockupViewModel")
    .filter((l) => l.contentType === "LOCKUP_CONTENT_TYPE_PLAYLIST" && l.contentId)
    .map((l) => {
      const count = JSON.stringify(l).match(/"(?:text|content)":"([\d,]+) (?:videos|episodes)"/);
      return {
        id: l.contentId,
        title: l.metadata?.lockupMetadataViewModel?.title?.content ?? "",
        count: count ? Number(count[1].replace(/,/g, "")) : 0,
      };
    });
}

/** Hour-long compilations would swallow a whole session on one "track". */
const COMPILATION = /jukebox|non[\s-]?stop|mashup|full album|\b\d+\s*(?:hours?|hrs?)\b|back\s*to\s*back/i;

/** "3:38" or "1:02:10" to seconds; 0 when unknown. */
function seconds(text) {
  if (!text) return 0;
  return text.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

/** "505M", "2.1K", "1.2B views", "521" to a number; 0 when unknown. */
function views(text) {
  const m = text?.replace(/,/g, "").match(/([\d.]+)\s*([KMB])?/i);
  if (!m) return 0;
  const scale = { K: 1e3, M: 1e6, B: 1e9 }[m[2]?.toUpperCase()] ?? 1;
  return Math.round(Number(m[1]) * scale);
}

/** Songs only: no 30-second status clips, no hour-long compilations. */
const MIN_SECONDS = 75;
const MAX_SECONDS = 9 * 60;

async function playlistTracks(playlistId) {
  const data = initialData(await getPage(`https://www.youtube.com/playlist?list=${playlistId}&hl=en`));
  const seen = new Set();
  const tracks = [];

  // Current layout: lockupViewModel per video.
  for (const l of collect(data, "lockupViewModel")) {
    if (l.contentType !== "LOCKUP_CONTENT_TYPE_VIDEO" || !l.contentId || seen.has(l.contentId)) continue;
    const md = l.metadata?.lockupMetadataViewModel;
    const raw = md?.title?.content ?? "";
    const artist = md?.metadata?.contentMetadataViewModel?.metadataRows?.[0]?.metadataParts?.[0]?.text?.content ?? "";
    const duration = seconds(JSON.stringify(l.contentImage ?? {}).match(/"text":"(\d+:\d{2}(?::\d{2})?)"/)?.[1]);
    // Second metadata row is "<views> · <age>".
    const viewText = md?.metadata?.contentMetadataViewModel?.metadataRows?.[1]?.metadataParts?.[0]?.text?.content;
    seen.add(l.contentId);
    tracks.push({ id: l.contentId, raw, artist, duration, views: views(viewText) });
  }
  // Older layout: playlistVideoRenderer.
  for (const r of collect(data, "playlistVideoRenderer")) {
    if (!r.videoId || seen.has(r.videoId)) continue;
    seen.add(r.videoId);
    tracks.push({
      id: r.videoId,
      raw: r.title?.runs?.[0]?.text ?? r.title?.simpleText ?? "",
      artist: r.shortBylineText?.runs?.[0]?.text ?? "",
      duration: Number(r.lengthSeconds ?? 0),
      views: views(r.videoInfo?.runs?.[0]?.text),
    });
  }

  return tracks
    .filter((t) => t.raw && !/^\[(?:private|deleted) video\]$/i.test(t.raw))
    .filter((t) => !COMPILATION.test(t.raw))
    .filter((t) => t.duration === 0 || (t.duration >= MIN_SECONDS && t.duration <= MAX_SECONDS))
    .map((t) => ({ ...t, ...parseUpload(t.raw, t.artist) }))
    .map((t) => ({
      id: t.id,
      youtubeId: t.id,
      title: t.title,
      artist: t.artist,
      cover: `https://i.ytimg.com/vi/${t.id}/hqdefault.jpg`,
      views: t.views,
    }));
}

/** Playlist titles that signal a current, curated chart. */
const FRESH = /trend|viral|reel|insta|2026|2025|latest|new|top\s*\d+|hits/i;

async function exists(file) {
  try {
    await access(file);
    return true;
  } catch {
    return false;
  }
}

/** The Reels-trending search for a tape: its own vibe, as it trends on Instagram. */
function reelsQueryFor(sub) {
  if (sub.reelsQuery) return sub.reelsQuery;
  const base = (sub.query ?? sub.hint).replace(/\b(?:best|hit|hits|top|songs?|playlist|collection|\d{4})\b/gi, " ");
  return `instagram reels trending ${base.replace(/\s+/g, " ").trim()} songs`;
}

/** One song into the pool; a repeat (same id or title) keeps the most-viewed upload. */
function addToPool(pool, t, { exclude = null, match = null } = {}) {
  if (exclude && exclude.test(t.title)) return false;
  if (match && !match.test(`${t.title} ${t.artist}`)) return false;
  // "PISTOL" and "Pistol - Cigarettes After Sex" are one song: drop the artist first.
  const bare = match ? t.title.replace(new RegExp(match.source, "gi"), "") : t.title;
  const key = bare.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
  const prior = pool.byId.get(t.id) ?? pool.byTitle.get(key);
  if (prior) {
    if ((t.views ?? 0) <= (prior.views ?? 0)) return false;
    pool.byId.delete(prior.id);
  }
  pool.byId.set(t.id, t);
  pool.byTitle.set(key, t);
  return true;
}

/**
 * Pools the songs of the playlists a search finds for one vibe: up to
 * `maxSources` playlists that give songs. A song seen twice (by video id or
 * normalised title) keeps whichever upload has more views.
 */
async function gather(query, pool, { viral = false, maxSources = 4, exclude = null, match = null } = {}) {
  const candidates = await searchPlaylists(query);
  const big = candidates.filter((c) => c.count >= MIN_PLAYLIST);
  const ordered = [
    ...big.filter((c) => FRESH.test(c.title)),
    ...big.filter((c) => !FRESH.test(c.title)),
    ...[...candidates].sort((a, b) => b.count - a.count),
  ];
  const tried = new Set();
  let sources = 0;
  for (const pick of ordered) {
    if (sources >= maxSources || tried.size >= maxSources + 4) break;
    if (tried.has(pick.id) || pool.playlists.has(pick.id)) continue;
    tried.add(pick.id);
    pool.playlists.add(pick.id);
    let found;
    try {
      found = await playlistTracks(pick.id);
    } catch {
      continue;
    }
    if (found.length < 10) continue;
    let added = 0;
    for (const t of found) if (addToPool(pool, viral ? { ...t, viral: true } : t, { exclude, match })) added++;
    if (added > 0) {
      sources++;
      pool.sources.push({ id: pick.id, title: pick.title, viral });
    }
  }
}

/** Adds every song of hand-picked playlists to the pool (repeats keep the most-viewed upload). */
async function gatherPinned(ids, pool, { exclude = null, match = null } = {}) {
  for (const id of ids) {
    if (pool.playlists.has(id)) continue;
    pool.playlists.add(id);
    const found = await playlistTracks(id);
    let added = 0;
    for (const t of found) if (addToPool(pool, { ...t, pinned: true }, { exclude, match })) added++;
    if (added > 0) pool.sources.push({ id, title: "pinned", viral: false });
  }
}

/** The pool's biggest songs by YouTube views, LIMIT of them. */
function topByViews(pool) {
  return [...pool.byId.values()]
    .sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)) || (b.views ?? 0) - (a.views ?? 0))
    .slice(0, LIMIT)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    .map(({ pinned, ...t }) => t);
}

function newPool() {
  return { byId: new Map(), byTitle: new Map(), playlists: new Set(), sources: [] };
}

async function buildOne(category, sub) {
  const file = path.join(OUT_DIR, category.slug, `${sub.slug}.json`);
  const label = `${category.slug}/${sub.slug}`;
  const pool = newPool();

  // A "Viral on Reels" tape is nothing but Reels-trending songs.
  if (sub.viralOnly) {
    for (const q of sub.viralOnly) await gather(q, pool, { viral: true, maxSources: 4 });
    const tracks = topByViews(pool);
    if (tracks.length < 15) throw new Error(`only ${tracks.length} viral songs found`);
    await mkdir(path.dirname(file), { recursive: true });
    const payload = { reelsQueries: sub.viralOnly, rankedBy: "views", sources: pool.sources, tracks };
    await writeFile(file, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
    console.log(`  ✓ ${label}: ${tracks.length} viral tracks, top ${fmt(tracks[0]?.views)} views`);
    return;
  }

  const exclude = sub.exclude ? new RegExp(sub.exclude, "i") : null;
  // A single artist's tape keeps only that artist and may draw on more playlists.
  const match = sub.match ? new RegExp(sub.match, "i") : null;

  // 0. Hand-picked playlists define the tape; with 50 songs of their own, no search.
  if (sub.playlists?.length) await gatherPinned(sub.playlists, pool, { exclude, match });
  const pinnedFull = pool.byId.size >= LIMIT;

  // 1. What this vibe sounds like on Instagram Reels right now.
  //    Skipped for a single artist's catalogue (reels: false).
  const reelsQuery = sub.reels === false || pinnedFull ? null : reelsQueryFor(sub);
  try {
    if (reelsQuery) await gather(reelsQuery, pool, { viral: true, maxSources: 3, exclude, match });
  } catch (err) {
    console.warn(`  ! ${label}: reels search failed (${err.message}), using the main search only`);
  }

  // 2. The vibe's own playlists. Both pools are ranked together by views.
  if (sub.query && !pinnedFull) await gather(sub.query, pool, { maxSources: match ? 8 : 4, exclude, match });

  let tracks = topByViews(pool);
  // A local tape keeps its own songs and only stores the viral ones here.
  if (!sub.query) tracks = tracks.filter((t) => t.viral);
  if (sub.query && tracks.length < 15) throw new Error(`only ${tracks.length} playable songs found`);
  if (!sub.query && tracks.length === 0) throw new Error("no viral songs found");

  await mkdir(path.dirname(file), { recursive: true });
  const payload = { query: sub.query ?? null, reelsQuery, rankedBy: "views", sources: pool.sources, tracks };
  await writeFile(file, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  const viral = tracks.filter((t) => t.viral).length;
  console.log(`  ✓ ${label}: ${tracks.length} tracks (${viral} from Reels), top ${fmt(tracks[0]?.views)} views`);
}

function fmt(n = 0) {
  return Intl.NumberFormat("en", { notation: "compact" }).format(n);
}

async function main() {
  const args = process.argv.slice(2);
  const force = args.includes("--force");
  const filter = args.find((a) => !a.startsWith("--"));

  const jobs = [];
  for (const category of categories) {
    for (const sub of category.subs) {
      if (!sub.query && !sub.viralOnly && !sub.playlists && sub.source !== "local") continue;
      const key = `${category.slug}/${sub.slug}`;
      if (filter && filter !== category.slug && filter !== key) continue;
      const file = path.join(OUT_DIR, category.slug, `${sub.slug}.json`);
      if (!force && (await exists(file))) continue;
      jobs.push({ category, sub, key });
    }
  }
  console.log(`Building ${jobs.length} tape(s)…`);

  const failed = [];
  let next = 0;
  async function worker() {
    while (next < jobs.length) {
      const job = jobs[next++];
      try {
        await buildOne(job.category, job.sub);
      } catch (err) {
        failed.push(job.key);
        console.warn(`  ✗ ${job.key}: ${err.message}`);
      }
      await new Promise((r) => setTimeout(r, 400));
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));

  console.log(`\nDone. ${jobs.length - failed.length} built, ${failed.length} failed.`);
  if (failed.length) {
    console.log(`Retry with: npm run catalog -- <category/sub>\n  ${failed.join("\n  ")}`);
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(`\nError: ${err.message}`);
  process.exit(1);
});
