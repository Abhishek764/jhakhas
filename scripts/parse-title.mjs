/**
 * Turns a YouTube upload title into { title, artist }.
 *
 * Indian label uploads pack everything into one line:
 *   "#Video | पियर फराक वाली | #Pawan Singh #Anupma Yadav | Piyar Farak Wali | New Bhojpuri Song 2023"
 * The song is the native-script segment, or better its Latin twin (the
 * segment with the same number of words); the singer is the first #tag or
 * "A, B" segment. Plain "Artist - Title (Official Video)" uploads keep the
 * simple cleaner and the channel as artist.
 */

/** Noise words music channels bolt onto upload titles. */
const NOISE = "full|official|video|songs?|audio|hd|4k|8k|lyrics?|lyrical|jukebox|hq|visualizer|music|version|remaster(?:ed)?";

/** Indic scripts: Devanagari through Sinhala. */
const NATIVE = /[ऀ-෿]/;
const LATIN = /[A-Za-z]/;

export function cleanTitle(rawTitle) {
  let t = rawTitle;
  // Soundtrack credit: Tu Jo Hans Hans Ke (From "Raja Bhaiya")
  t = t.replace(/\(\s*from\s+[^)]*\)/gi, " ");
  t = t.replace(new RegExp(`\\((?:[^()]*(?:${NOISE})[^()]*)\\)`, "gi"), " ");
  t = t.replace(new RegExp(`\\[(?:[^\\[\\]]*(?:${NOISE})[^\\[\\]]*)\\]`, "gi"), " ");
  // Leading noise label: "Official Video: High End"
  t = t.replace(new RegExp(`^(?:${NOISE})(?:\\s+(?:${NOISE}))*\\s*:\\s*`, "i"), "");
  t = t.replace(/\|.*$/, " ");
  t = t.replace(/#\S+/g, " ");
  t = t.replace(new RegExp(`\\s*[-–—]\\s*(?:${NOISE})\\b.*$`, "i"), " ");
  t = t.replace(new RegExp(`\\s+(?:${NOISE})(?:\\s+(?:${NOISE}))*\\s*$`, "i"), " ");
  t = t.replace(/^[^\p{L}\p{N}(]+/u, "");
  t = t.replace(/[^\p{L}\p{N}\p{M})\]"'!?]+$/u, "");
  // Drop a quote or bracket left without its partner.
  if ((t.match(/"/g) ?? []).length % 2 === 1) t = t.replace(/"/g, "");
  if (t.split("[").length !== t.split("]").length) t = t.replace(/[[\]]/g, "");
  if (t.split("(").length !== t.split(")").length) t = t.replace(/[()]/g, "");
  t = t.replace(/\s{2,}/g, " ").trim();
  return t || rawTitle.trim();
}

export function cleanArtist(name) {
  return (
    name
      .replace(/\s*-\s*Topic$/i, "")
      .replace(/VEVO$/i, "")
      .replace(/^the\s+(.+?)\s+official$/i, "$1")
      .replace(/\s+official$/i, "")
      .trim() || "Unknown"
  );
}

/** A segment that is a label, a format tag or a promo line, not a song or a singer. */
const JUNK =
  /^(?:#?\s*)?(?:video|4k|hd|official|full)(?:\s+(?:video|song))?$|\b(?:songs?|gaana|gana|records|music|films?|entertainment|pictures|official|dhamaka|junction|lofi|slowed|reverb|remix|mix|dj|edm|20\d\d|instagram|viral|trending|superhit|status|video|dance|series|saregama|zee|tips|sony|yrf|vevo|melodies|white hill)\b|गाना|गीत|सुपरहिट|पॉवरफुल|धमाकेदार/i;

const PREFIX = /^(?:#?(?:video|4k|hd)\s*)+/i;

/** First sound of a Devanagari word, as the Latin letters it is usually spelt with. */
const SOUND = {
  अ: "a", आ: "a", इ: "ie", ई: "ie", उ: "u", ऊ: "u", ए: "ey", ऐ: "ae", ओ: "o", औ: "ao",
  क: "kq", ख: "k", ग: "g", घ: "g", च: "c", छ: "c", ज: "jz", झ: "j", ट: "t", ठ: "t", ड: "d", ढ: "d",
  त: "t", थ: "t", द: "d", ध: "d", न: "n", प: "p", फ: "pf", ब: "b", भ: "b", म: "m", य: "y", र: "r",
  ल: "l", व: "vw", श: "s", ष: "s", स: "s", ह: "h", ज़: "z", फ़: "f",
};

function words(s) {
  return s.split(/\s+/).filter(Boolean);
}

/** How many words of a Latin segment start with the sound of the native word in the same place. */
function twinScore(native, latin) {
  const n = words(native);
  const l = words(latin);
  let score = 0;
  for (let i = 0; i < Math.min(n.length, l.length); i++) {
    const sounds = SOUND[n[i][0]];
    if (sounds && sounds.includes(l[i][0].toLowerCase())) score++;
  }
  return score;
}

function tidy(s) {
  return s
    .replace(/@\S+/g, " ")
    .replace(PREFIX, "")
    .replace(/\s{2,}/g, " ")
    .replace(/^[\s,.:~\-–—]+|[\s,.:~\-–—]+$/g, "")
    .trim();
}

function titleCase(s) {
  if (s !== s.toUpperCase() && s !== s.toLowerCase()) return s;
  return s.toLowerCase().replace(/(^|\s)(\p{L})/gu, (_, a, b) => a + b.toUpperCase());
}

const norm = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

function nameFrom(seg) {
  const first = seg
    .replace(/\b(?:ft|feat)\b\.?/gi, " ")
    .replace(/\bpower\s*star\b/gi, " ")
    .split(/[,&#]|\s+x\s+|\s+and\s+/i)
    .map((p) => p.replace(/_/g, " ").replace(/[\u0900-\u0DFF].*$/, "").replace(/\s{2,}/g, " ").trim())
    .find((p) => LATIN.test(p) && words(p).length <= 4 && !JUNK.test(p));
  return first ? titleCase(first).replace(/(^|\s)(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase()) : null;
}

export function parseUpload(raw, channel = "") {
  // "#Song Name - #singer ,#other": the song is the leading tag, the rest are tags.
  const leadTag = !raw.includes("|") && !NATIVE.test(raw) ? raw.match(/^#([^#|]+?)\s+[-–—]\s*#(\w+)/) : null;
  if (leadTag && !JUNK.test(leadTag[1])) return { title: titleCase(leadTag[1].trim()), artist: cleanArtist(channel) };
  const fallback = splitArtist(titleCase(cleanTitle(raw)), cleanArtist(channel));
  if (!raw.includes("|") && !NATIVE.test(raw)) return fallback;

  // Pull "(Latin twin)" out as its own segment, then split on every separator.
  const pulled = raw.replace(/\(([^()]*)\)/g, (m, inner) => (JUNK.test(inner) ? " " : ` | ${inner} | `));
  const splitter = NATIVE.test(raw)
    ? /\s*\|+\s*|\s+l\s+|\s+[-–—~]\s*|\s*[-–—](?=[\u0900-\u0DFF])|(?<=[\u0900-\u0DFF])\s*[-–—]\s*/
    : /\s*\|+\s*/;
  const segs = pulled
    .split(splitter)
    .map((part) => {
      const text = tidy(part);
      // Latin parts get the noise cleaner ("Dushman Banal Zamana - FULL SONG").
      const clean = NATIVE.test(text) ? text.replace(/#/g, "").trim() : cleanTitle(text.replace(/#/g, ""));
      return { raw: part.trim(), text, clean };
    })
    .filter((s) => s.text && s.clean);

  const isPerson = (s) => /^#/.test(s.raw.replace(PREFIX, "").trim()) || /\b(?:ft|feat)\b\.?|[,&]/i.test(s.raw);
  const isLatin = (s) => /[A-Za-z0-9]/.test(s.clean) && !NATIVE.test(s.clean);
  const isChannel = (s) => norm(s.clean) === norm(cleanArtist(channel));
  const good = segs.filter((s) => !JUNK.test(s.clean));

  // The native words of a segment ("Pawan Singh का गाना" keeps only its native part).
  const nativePart = (s) => words(s.clean).filter((w) => NATIVE.test(w)).join(" ");
  const native = good.filter((s) => !isPerson(s) && nativePart(s) && !JUNK.test(nativePart(s)));
  const latin = good.filter((s) => isLatin(s) && !isPerson(s) && !isChannel(s));

  let title = null;
  let used = null;
  if (native.length) {
    const n = nativePart(native[0]);
    const count = words(n).length;
    const ranked = latin
      .map((s) => ({ s, score: twinScore(n, s.clean), diff: Math.abs(words(s.clean).length - count) }))
      .filter((c) => c.diff <= 1 && c.score >= Math.max(1, Math.ceil(count / 2)))
      .sort((a, b) => b.score - a.score || a.diff - b.diff);
    used = ranked[0]?.s ?? null;
    title = used ? used.clean : n;
  } else if (latin.length) {
    used = latin[0];
    title = used.clean;
  }
  if (!title) return fallback;
  title = titleCase(title.replace(/#/g, "").trim());

  // Singer: a #tag or "A, B" segment first, then a plain two- or three-word name.
  const others = good.filter((s) => s !== used && !nativePart(s).length && norm(s.clean) !== norm(title));
  const tagged = others.filter(isPerson);
  const plain = others.filter((s) => !isPerson(s) && isLatin(s) && [2, 3].includes(words(s.clean).length));
  let artist = null;
  for (const s of [...tagged, ...plain]) {
    artist = nameFrom(s.raw.replace(PREFIX, ""));
    if (artist) break;
  }
  // "#Pawan Singh का पॉवरफुल": a tag inside a mixed segment.
  if (!artist) {
    const tag = raw.match(/#([A-Z][\p{L}_]+(?:\s[A-Z][\p{L}]+)?)/u)?.[1];
    if (tag && !JUNK.test(tag)) artist = titleCase(tag.replace(/_/g, " "));
  }
  return { title, artist: artist ?? cleanArtist(channel) };
}

/**
 * "Ed Sheeran - Shape of You" from Ed Sheeran's channel: the left side is the
 * artist, so the title is only the right side. Left as is when the left side
 * is not the channel (it may be part of the song name).
 */
export function splitArtist(title, channel) {
  const m = title.match(/^(.+?)\s+[-–—]\s+(.+)$/);
  if (!m) return { title, artist: channel };
  const [, left, right] = m;
  const a = norm(left);
  const c = norm(channel);
  const sameArtist = Boolean(a && c && (a === c || c.includes(a) || a.includes(c)));
  if (sameArtist) return { title: right.trim(), artist: left.trim() };
  // "Apocalypse - Cigarettes After Sex": the artist on the right.
  const r = norm(right);
  if (r && c && (r === c || c.includes(r) || r.includes(c))) return { title: left.trim(), artist: right.trim() };
  // "Barbadi Hoi - Shilpi Raj" on a DJ or label channel: the right side is the singer.
  const rightWords = words(right);
  if (JUNK.test(channel) && rightWords.length >= 2 && rightWords.length <= 3 && !JUNK.test(right)) {
    return { title: left.trim(), artist: right.trim() };
  }
  return { title, artist: channel };
}
