import { readFile, writeFile } from "node:fs/promises";

const NOISE = "full|official|video|songs?|audio|hd|4k|8k|lyrics?|lyrical|remix|jukebox|hq";

function clean(raw) {
  let t = raw;
  t = t.replace(new RegExp(`\\((?:[^()]*(?:${NOISE})[^()]*)\\)`, "gi"), " ");
  t = t.replace(new RegExp(`\\[(?:[^\\[\\]]*(?:${NOISE})[^\\[\\]]*)\\]`, "gi"), " ");
  t = t.replace(/\|.*$/, " ");
  t = t.replace(new RegExp(`\\s*[-–—]\\s*(?:${NOISE})\\b.*$`, "i"), " ");
  t = t.replace(new RegExp(`\\s+(?:${NOISE})(?:\\s+(?:${NOISE}))*\\s*$`, "i"), " ");
  t = t.replace(/^[^\p{L}\p{N}(]+/u, "");
  t = t.replace(/[^\p{L}\p{N}\p{M})]+$/u, "");
  t = t.replace(/\s{2,}/g, " ").trim();
  return t || raw.trim();
}

const file = new URL("../src/data/tracks.json", import.meta.url);
const tracks = JSON.parse(await readFile(file, "utf8"));
let changed = 0;
for (const tr of tracks) {
  const c = clean(tr.title);
  if (c !== tr.title) {
    tr.title = c;
    changed++;
  }
}
await writeFile(file, `${JSON.stringify(tracks, null, 2)}\n`, "utf8");
console.log(`retitled: ${changed}`);
const leftover = tracks.filter((x) => /\b8k\b|\bhd\b|\bvideo\b/i.test(x.title));
console.log(leftover.map((x) => x.title).join(" | ") || "no noise suffixes left");
