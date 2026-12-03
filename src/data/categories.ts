/**
 * The whole catalog: 13 vibes, each with its own look and its own shelf of
 * sub-categories. Every sub-category is one Top-50 tape.
 *
 * `query` is what scripts/build-catalog.mjs searches YouTube for (playlists
 * only); the first big enough public playlist becomes that sub-category's
 * tape in src/data/catalog/<category>/<sub>.json. A sub-category with
 * `source: "local"` plays src/data/tracks.json instead.
 */

import type { ComponentProps } from "react";
import type Aurora from "@/components/Aurora";
import type Balatro from "@/components/bits/Balatro";
import type DarkVeil from "@/components/bits/DarkVeil";
import type Galaxy from "@/components/bits/Galaxy";
import type Iridescence from "@/components/bits/Iridescence";
import type LightRays from "@/components/bits/LightRays";
import type Lightning from "@/components/bits/Lightning";
import type LiquidChrome from "@/components/bits/LiquidChrome";
import type Orb from "@/components/bits/Orb";
import type Particles from "@/components/bits/Particles";
import type Plasma from "@/components/bits/Plasma";
import type RippleGrid from "@/components/bits/RippleGrid";
import type Threads from "@/components/bits/Threads";
import type VinylPlayer from "@/components/VinylPlayer";
import type VideoBackground from "@/components/VideoBackground";

export type Background =
  | { kind: "aurora"; props: ComponentProps<typeof Aurora> }
  | { kind: "balatro"; props: ComponentProps<typeof Balatro> }
  | { kind: "darkveil"; props: ComponentProps<typeof DarkVeil> }
  | { kind: "galaxy"; props: ComponentProps<typeof Galaxy> }
  | { kind: "iridescence"; props: ComponentProps<typeof Iridescence> }
  | { kind: "lightrays"; props: ComponentProps<typeof LightRays> }
  | { kind: "lightning"; props: ComponentProps<typeof Lightning> }
  | { kind: "liquidchrome"; props: ComponentProps<typeof LiquidChrome> }
  | { kind: "orb"; props: ComponentProps<typeof Orb> }
  | { kind: "particles"; props: ComponentProps<typeof Particles> }
  | { kind: "plasma"; props: ComponentProps<typeof Plasma> }
  | { kind: "ripplegrid"; props: ComponentProps<typeof RippleGrid> }
  | { kind: "threads"; props: ComponentProps<typeof Threads> }
  | { kind: "vinyl"; props: ComponentProps<typeof VinylPlayer> }
  | { kind: "video"; props: ComponentProps<typeof VideoBackground> };

/** Display face for headings; body text always stays in the site sans. */
export type ThemeFont = "display" | "serif" | "heavy" | "round" | "mono";

/** A CSS-only texture laid over the WebGL layer. */
export type ThemeOverlay = "stripes" | "vinyl" | "speed" | "scanlines" | "smoke" | "halo" | "none";

export type Theme = {
  /** Page base colour behind the WebGL layer. */
  base: string;
  /** Main accent: buttons, progress, highlights. */
  accent: string;
  /** Second accent: gradients, borders, hover glows. */
  accent2: string;
  /** Text colour on top of `accent` (buttons). */
  onAccent: string;
  font: ThemeFont;
  overlay: ThemeOverlay;
  /** Opacity of the WebGL layer, 0–1. */
  bgOpacity: number;
  bg: Background;
};

export type SubCategory = {
  slug: string;
  name: string;
  /** The plain-language name, shown small under the Gen Z one. */
  hint: string;
  /** YouTube playlist search used by scripts/build-catalog.mjs. */
  query?: string;
  source?: "local";
  /** false: no Reels-trending songs mixed in (a single artist's catalogue). */
  reels?: boolean;
  /** Regex (case-insensitive) of titles to leave out, e.g. fan edits. */
  exclude?: string;
  /** Regex every song's title or channel must match: a single-artist tape. */
  match?: string;
  /** Reels-trending searches: the tape holds only viral songs from these. */
  viralOnly?: string[];
  /**
   * Hand-picked YouTube playlist ids that define the vibe. Their songs come
   * first, ranked by views; the search only fills what they leave short.
   */
  playlists?: string[];
};

export type Category = {
  slug: string;
  name: string;
  hint: string;
  tagline: string;
  /** Label above the sub-category list ("Pick a vibe", "Pick a language"). */
  pickLabel: string;
  theme: Theme;
  subs: SubCategory[];
};

export const categories: Category[] = [
  {
    slug: "truck-driver-era",
    name: "Truck Driver Era",
    hint: "Truck-wala 90s",
    tagline: "Horn OK Please. Highway at 2am, speaker on full.",
    pickLabel: "Pick a route",
    theme: {
      base: "#0b0705",
      accent: "#ffc247",
      accent2: "#e5484d",
      onAccent: "#2b0f04",
      font: "display",
      overlay: "stripes",
      bgOpacity: 0.8,
      bg: {
        kind: "aurora",
        props: { colorStops: ["#e08a17", "#8a3540", "#1f6b52"], amplitude: 1.4, speed: 0.7 },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral 90s bollywood songs", "90s bollywood songs trending on reels"] },
      { slug: "bus-speaker-bangers", name: "Bus Speaker Bangers", hint: "What the bus driver plays: 90s Bollywood", playlists: ["PL0umg_TNpoZTTdZVIi5tfX69pRmoMFGna"], query: "indian bus driver playlist 90s hindi songs", reels: false },
      { slug: "nasal-voice-rizz", name: "Nasal Voice Rizz", hint: "Kumar Sanu & Alka Yagnik", query: "kumar sanu alka yagnik 90s hit songs" },
      { slug: "dhaba-pe-heartbreak", name: "Dhaba Pe Heartbreak", hint: "90s sad songs", query: "90s bollywood sad songs dard bhare geet" },
      { slug: "udit-uncle-supremacy", name: "Udit Uncle Supremacy", hint: "Udit Narayan hits", query: "udit narayan 90s hit songs" },
      { slug: "pind-di-highway", name: "Pind Di Highway", hint: "90s Punjabi truck songs", query: "old punjabi songs 90s gurdas maan surjit bindrakhia" },
      { slug: "nusrat-at-3am", name: "Nusrat at 3AM", hint: "Qawwali night drive", query: "nusrat fateh ali khan best qawwali" },
    ],
  },
  {
    slug: "old-is-drip",
    name: "Old Is Drip",
    hint: "Vinyl & cassette era",
    tagline: "Your nani's playlist was harder than yours.",
    pickLabel: "Drop the needle",
    theme: {
      base: "#120b06",
      accent: "#e9c79a",
      accent2: "#b5653a",
      onAccent: "#1f1209",
      font: "serif",
      overlay: "vinyl",
      bgOpacity: 0.55,
      bg: {
        kind: "iridescence",
        props: { color: [0.62, 0.42, 0.24], speed: 0.35, amplitude: 0.08, brightness: 0.55, saturation: 0.7 },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral old hindi songs", "old retro songs trending on reels"] },
      { slug: "kishore-da-aura", name: "Kishore Da Aura", hint: "Kishore Kumar", query: "kishore kumar best songs" },
      { slug: "og-duo-goals", name: "OG Duo Goals", hint: "Lata & Rafi duets", query: "lata mangeshkar mohammed rafi duets" },
      { slug: "pancham-coded", name: "Pancham Coded", hint: "RD Burman", query: "rd burman hit songs" },
      { slug: "ghazal-and-chai-healing", name: "Ghazal & Chai Healing", hint: "Ghazals", query: "jagjit singh ghulam ali best ghazals" },
      { slug: "bappi-da-bling-era", name: "Bappi Da Bling Era", hint: "80s disco", query: "bappi lahiri 80s disco songs" },
      { slug: "chamkila-lore", name: "Chamkila Lore", hint: "Old Punjabi folk", query: "amar singh chamkila old songs" },
    ],
  },
  {
    slug: "bollywood-slay",
    name: "Bollywood Slay",
    hint: "Bollywood party bangers",
    tagline: "No chill. Only naach.",
    pickLabel: "Pick the party",
    theme: {
      base: "#12051c",
      accent: "#ffd447",
      accent2: "#ff3d9a",
      onAccent: "#2a0a1c",
      font: "round",
      overlay: "none",
      bgOpacity: 0.7,
      bg: {
        kind: "balatro",
        props: { color1: "#ff3d9a", color2: "#7b2cff", color3: "#12051c", speed: 0.8, pixelSize: 900 },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral bollywood songs 2026", "bollywood songs trending on instagram reels"] },
      { slug: "sangeet-main-character", name: "Sangeet Main Character", hint: "Shaadi & Sangeet dance", query: "bollywood wedding sangeet dance songs" },
      { slug: "club-mein-aura-farming", name: "Club Mein Aura Farming", hint: "Club hits", query: "bollywood party songs 2026 hits" },
      { slug: "item-song-supremacy", name: "Item Song Supremacy", hint: "Item numbers", query: "bollywood item songs" },
      { slug: "remix-brainrot", name: "Remix Brainrot", hint: "DJ remixes", query: "bollywood dj remix nonstop songs" },
      { slug: "yo-yo-era", name: "Yo Yo Era", hint: "Badshah & Honey Singh", query: "yo yo honey singh badshah top hits playlist" },
      { slug: "garba-gang", name: "Garba Gang", hint: "Garba & Dandiya", query: "garba dandiya songs navratri" },
    ],
  },
  {
    slug: "angreji-vibe-check",
    name: "Angreji Vibe Check",
    hint: "English top hits",
    tagline: "Global charts, desi ears.",
    pickLabel: "Pick the vibe",
    theme: {
      base: "#040814",
      accent: "#7cc4ff",
      accent2: "#ffffff",
      onAccent: "#041327",
      font: "round",
      overlay: "none",
      bgOpacity: 0.85,
      bg: {
        kind: "threads",
        props: { color: "#7cc4ff", accentColor: "#ffffff", amplitude: 1, distance: 0.2 },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral english songs 2026", "english songs trending on instagram reels"] },
      { slug: "trending-rn", name: "Trending Rn", hint: "Global Top 50", query: "global top 50 songs 2026 hits" },
      { slug: "y2k-nostalgia", name: "Y2K Nostalgia", hint: "2000s Pop & R&B", query: "2000s pop rnb hits" },
      { slug: "bars-only", name: "Bars Only", hint: "Hip-hop & rap", query: "best hip hop rap hits" },
      { slug: "boomer-bangers", name: "Boomer Bangers", hint: "80s & 90s classics", query: "80s 90s english classic hits" },
      { slug: "touch-grass-chill", name: "Touch Grass Chill", hint: "Chill & lo-fi", query: "chill english songs vibes" },
      { slug: "emo-phase-never-ended", name: "Emo Phase Never Ended", hint: "Rock anthems", query: "emo pop punk rock anthems 2000s" },
    ],
  },
  {
    slug: "dopamine-drive",
    name: "Dopamine Drive",
    hint: "Infinity speed car EDM",
    tagline: "Foot down. Bass up. Brain off.",
    pickLabel: "Pick a gear",
    theme: {
      base: "#050303",
      accent: "#ff2a2a",
      accent2: "#ffb800",
      onAccent: "#ffffff",
      font: "heavy",
      overlay: "speed",
      bgOpacity: 1,
      bg: {
        kind: "galaxy",
        props: { starColors: ["#ff2a2a", "#ffb800", "#ffffff"], starSpeed: 2.6, speed: 1.6, density: 1.4, glowIntensity: 0.45 },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral phonk songs", "edm phonk songs trending on reels car"] },
      { slug: "festival-core", name: "Festival Core", hint: "Big room EDM", query: "big room festival edm mix" },
      { slug: "phonk-mode", name: "Phonk Mode", hint: "Drift phonk", query: "drift phonk playlist" },
      { slug: "bass-kills-speaker", name: "Bass Kills Speaker", hint: "Bass boosted car music", query: "car music bass boosted" },
      { slug: "3am-highway-trance", name: "3AM Highway Trance", hint: "Trance", query: "trance classics anthems" },
      { slug: "desi-drop-hits", name: "Desi Drop Hits", hint: "Desi EDM remixes", query: "desi edm bollywood remix drop" },
      { slug: "no-brakes-dnb", name: "No Brakes DnB", hint: "Drum & bass", query: "drum and bass hits" },
    ],
  },
  {
    slug: "bhojpuri-unhinged",
    name: "Bhojpuri Unhinged",
    hint: "Bhojpuri",
    tagline: "Lollypop se bhi zyada meetha. Aur zyada loud.",
    pickLabel: "Pick the mela",
    theme: {
      base: "#140700",
      accent: "#ff8a00",
      accent2: "#19c37d",
      onAccent: "#241000",
      font: "heavy",
      overlay: "halo",
      bgOpacity: 0.75,
      bg: {
        kind: "plasma",
        props: { color: "#ff6a00", speed: 0.8, scale: 1.1, brightness: 0.9 },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral bhojpuri songs 2026", "bhojpuri songs trending on reels"] },
      { slug: "dj-pe-bawaal", name: "DJ Pe Bawaal", hint: "Bhojpuri DJ party", query: "bhojpuri dj songs 2026 pawan singh khesari lal" },
      { slug: "bhojpuri-rizz", name: "Bhojpuri Rizz", hint: "Romantic Bhojpuri", query: "bhojpuri romantic songs new" },
      { slug: "holi-mein-chaos", name: "Holi Mein Chaos", hint: "Holi songs", query: "bhojpuri holi songs" },
      { slug: "chhath-vibes", name: "Chhath Vibes", hint: "Chhath & Bhakti", query: "chhath puja geet sharda sinha" },
      { slug: "og-bhojpuri-lore", name: "OG Bhojpuri Lore", hint: "Old Bhojpuri classics", query: "old bhojpuri songs bharat sharma vyas" },
      { slug: "village-core", name: "Village Core", hint: "Lokgeet", query: "bhojpuri lokgeet folk songs" },
    ],
  },
  {
    slug: "villain-era",
    name: "Villain Era",
    hint: "Badmashi songs",
    tagline: "Not the hero. Never was.",
    pickLabel: "Pick a language",
    theme: {
      base: "#050403",
      accent: "#d4a537",
      accent2: "#8b0000",
      onAccent: "#140d02",
      font: "heavy",
      overlay: "scanlines",
      bgOpacity: 0.9,
      bg: {
        kind: "lightning",
        props: { color: "#d4a537", speed: 0.8, intensity: 0.9, size: 1 },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral badmashi songs", "punjabi haryanvi gangster songs trending on reels"] },
      { slug: "jatt-mode", name: "Jatt Mode", hint: "Punjabi badmashi", query: "punjabi gangster songs 2026 top hits" },
      { slug: "haryanvi-chhora-aura", name: "Haryanvi Chhora Aura", hint: "Haryanvi badmashi", query: "haryanvi badmashi songs 2026 masoom sharma" },
      { slug: "bihari-dabangg", name: "Bihari Dabangg", hint: "Bhojpuri badmashi", query: "bhojpuri rangdari songs" },
      { slug: "multiverse-villain", name: "Multiverse Villain", hint: "Mixed badmashi", query: "badmashi songs punjabi haryanvi mix" },
    ],
  },
  {
    slug: "situationship-hours",
    name: "Situationship Hours",
    hint: "Slow, smoky, late-night",
    tagline: "What are we? Don't answer. Just press play.",
    pickLabel: "Pick a mood",
    theme: {
      base: "#080808",
      accent: "#ececec",
      accent2: "#8a8a8a",
      onAccent: "#0a0a0a",
      font: "serif",
      overlay: "smoke",
      bgOpacity: 0.8,
      bg: {
        kind: "particles",
        props: { particleColors: ["#ffffff", "#bdbdbd"], particleCount: 240, speed: 0.04, particleBaseSize: 80, alphaParticles: true, disableRotation: false },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral aesthetic songs", "aesthetic slowed songs trending on reels"] },
      { slug: "smoke-and-slowcore", name: "Smoke & Slowcore", hint: "Dream pop", query: "dream pop slowcore playlist" },
      { slug: "sad-girl-autumn", name: "Sad Girl Autumn", hint: "Sad indie", query: "phoebe bridgers mitski sad indie" },
      { slug: "desi-soft-launch", name: "Desi Soft Launch", hint: "Prateek Kuhad, Anuv Jain", query: "prateek kuhad anuv jain indie songs" },
      { slug: "bedroom-pop-delulu", name: "Bedroom Pop Delulu", hint: "Bedroom pop", query: "bedroom pop clairo rex orange county" },
      { slug: "3am-overthinking", name: "3AM Overthinking", hint: "Late-night lo-fi", query: "late night lofi sad songs" },
      { slug: "rain-on-window", name: "Rain on Window", hint: "Ambient", query: "ambient rain music relaxing" },
    ],
  },
  {
    slug: "heartbreak-arc",
    name: "Heartbreak Arc",
    hint: "Dil toota",
    tagline: "Seen at 11:52. No reply.",
    pickLabel: "Pick your pain",
    theme: {
      base: "#05070f",
      accent: "#8fb3ff",
      accent2: "#f4a6b8",
      onAccent: "#060b1d",
      font: "serif",
      overlay: "none",
      bgOpacity: 0.9,
      bg: {
        kind: "orb",
        props: { colors: ["#1f3a8a", "#8fb3ff", "#f4a6b8"], hoverIntensity: 0.4, rotateOnHover: true },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral sad songs hindi", "sad songs trending on instagram reels"] },
      { slug: "arijit-crying-club", name: "Arijit Crying Club", hint: "Arijit sad songs", query: "arijit singh sad songs" },
      { slug: "bewafa-lore", name: "Bewafa Lore", hint: "Bewafa songs", query: "bewafa sad songs hindi" },
      { slug: "punjabi-heartbreak", name: "Punjabi Heartbreak", hint: "Punjabi sad songs", query: "punjabi sad songs" },
      { slug: "ex-ka-status-song", name: "Ex Ka Status Song", hint: "Status-style sad songs", query: "hindi sad songs status trending" },
      { slug: "moving-on-speedrun", name: "Moving On Speedrun", hint: "Breakup recovery", query: "breakup songs hindi upbeat" },
      { slug: "english-sad-hours", name: "English Sad Hours", hint: "English sad songs", query: "english sad songs" },
    ],
  },
  {
    slug: "gym-rat-aura",
    name: "Gym Rat Aura",
    hint: "Gym",
    tagline: "One more rep. Then one more song.",
    pickLabel: "Pick a set",
    theme: {
      base: "#050703",
      accent: "#c6ff00",
      accent2: "#ffffff",
      onAccent: "#111a00",
      font: "heavy",
      overlay: "none",
      bgOpacity: 0.7,
      bg: {
        kind: "ripplegrid",
        props: { color: "#c6ff00", rippleStrength: 0.6, glow: 0.6 },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral gym songs", "gym workout songs trending on reels"] },
      { slug: "pr-day-phonk", name: "PR Day Phonk", hint: "Heavy lifting", query: "gym phonk workout" },
      { slug: "desi-gym-josh", name: "Desi Gym Josh", hint: "Punjabi & Haryanvi gym", query: "punjabi gym songs workout" },
      { slug: "hip-hop-pump", name: "Hip-hop Pump", hint: "Rap workout", query: "hip hop workout music" },
      { slug: "cardio-speedrun", name: "Cardio Speedrun", hint: "Running EDM", query: "running workout edm" },
      { slug: "sigma-grindset", name: "Sigma Grindset", hint: "Motivation", query: "motivational workout songs" },
      { slug: "cooldown-stretch", name: "Cooldown Stretch", hint: "Chill after workout", query: "chill cooldown music stretching" },
    ],
  },
  {
    slug: "lock-in-mode",
    name: "Lock In Mode",
    hint: "Study & focus",
    tagline: "Phone face down. Brain face up.",
    pickLabel: "Pick a focus",
    theme: {
      base: "#020b0a",
      accent: "#5eead4",
      accent2: "#a7f3d0",
      onAccent: "#022420",
      font: "mono",
      overlay: "none",
      bgOpacity: 0.6,
      bg: {
        kind: "darkveil",
        props: { color: "#0f766e", speed: 0.4, warp: 0.4 },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral lofi songs", "lofi songs trending on reels"] },
      { slug: "lo-fi-lock-in", name: "Lo-fi Lock In", hint: "Lo-fi beats", query: "lofi hip hop beats study" },
      { slug: "desi-lo-fi-padhai", name: "Desi Lo-fi Padhai", hint: "Bollywood lo-fi", query: "bollywood lofi slowed reverb playlist" },
      { slug: "exam-night-grind", name: "Exam Night Grind", hint: "Focus instrumental", query: "deep focus instrumental music study" },
      { slug: "piano-brain", name: "Piano Brain", hint: "Piano & classical", query: "calm piano music study" },
      { slug: "brown-noise-focus", name: "Brown Noise Focus", hint: "White & brown noise", query: "brown noise focus" },
      { slug: "pomodoro-beats", name: "Pomodoro Beats", hint: "Focus beats, song by song", query: "focus study beats songs playlist" },
    ],
  },
  {
    slug: "rizz-hours",
    name: "Rizz Hours",
    hint: "Romantic",
    tagline: "Send this to them. You know who.",
    pickLabel: "Pick the feeling",
    theme: {
      base: "#120308",
      accent: "#ff6b9d",
      accent2: "#ffc2d4",
      onAccent: "#2a0614",
      font: "serif",
      overlay: "none",
      bgOpacity: 0.55,
      bg: {
        kind: "liquidchrome",
        props: { color: "#ff6b9d", speed: 0.25, amplitude: 0.35, interactive: true },
      },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral romantic songs 2026", "romantic songs trending on instagram reels"] },
      { slug: "arijit-romance-era", name: "Arijit Romance Era", hint: "Arijit romantic", query: "arijit singh romantic songs" },
      { slug: "90s-love-letters", name: "90s Love Letters", hint: "90s romantic", query: "90s romantic songs hindi" },
      { slug: "punjabi-rizz", name: "Punjabi Rizz", hint: "Punjabi romantic", query: "punjabi romantic songs 2026 hits" },
      { slug: "shaadi-wala-pyaar", name: "Shaadi Wala Pyaar", hint: "Wedding romantic", query: "romantic wedding songs bollywood" },
      { slug: "delulu-love-songs", name: "Delulu Love Songs", hint: "English romantic", query: "english love songs" },
      { slug: "long-drive-pyaar", name: "Long Drive Pyaar", hint: "Romantic drive", query: "romantic long drive songs hindi" },
    ],
  },
  {
    slug: "cigarettes-after-sex-mode",
    name: "Cigarettes After Sex Mode",
    hint: "CAS, Lord Huron and slow cuddle songs",
    tagline: "Lights off. Needle down. Stay a little longer.",
    pickLabel: "Pick a side",
    theme: {
      base: "#0a0908",
      accent: "#e9e4da",
      accent2: "#9c9285",
      onAccent: "#0a0908",
      font: "serif",
      overlay: "smoke",
      bgOpacity: 1,
      bg: { kind: "vinyl", props: {} },
    },
    subs: [
      { slug: "viral-on-reels", name: "Viral on Reels", hint: "Only the songs blowing up on Instagram Reels", viralOnly: ["instagram reels viral cigarettes after sex lord huron songs", "dreamy aesthetic songs trending on reels cigarettes after sex"] },
      { slug: "every-cas-song", name: "Every CAS Song", hint: "The whole Cigarettes After Sex catalogue", query: "cigarettes after sex all songs full discography", reels: false, exclude: "slow|reverb|instrumental|sped|cover|8d|karaoke|nightcore|live at|tradu|legendad", match: "cigarettes after sex" },
      { slug: "lord-huron-lore", name: "Lord Huron Lore", hint: "Lord Huron", query: "lord huron all songs playlist", reels: false, exclude: "slow|reverb|instrumental|sped|cover|8d|karaoke|nightcore", match: "lord huron" },
      { slug: "cuddle-core", name: "Cuddle Core", hint: "Slow songs to fall asleep holding someone", query: "cuddle songs slow romantic indie playlist" },
      { slug: "wicked-game-energy", name: "Wicked Game Energy", hint: "Mazzy Star, Chris Isaak, Beach House", query: "mazzy star chris isaak beach house dreamy songs" },
      { slug: "slowed-and-smoked", name: "Slowed & Smoked", hint: "Slowed and reverb dream pop", query: "cigarettes after sex slowed reverb" },
      { slug: "cas-adjacent", name: "CAS Adjacent", hint: "Songs that sound like CAS", query: "songs like cigarettes after sex playlist" },
    ],
  },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}

export function getSub(category: Category, slug: string): SubCategory | undefined {
  return category.subs.find((s) => s.slug === slug);
}

export const totalSubs = categories.reduce((n, c) => n + c.subs.length, 0);
