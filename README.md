<p align="center">
  <img src="public/icon.svg" width="96" height="96" alt="Jhakhas logo: four big dots, the top-right one the odd one out" />
</p>

<h1 align="center">jhakhas · झक्कास</h1>

<p align="center">
  <strong>Pick a vibe. Play its top 50.</strong><br />
  A free desi music web app: 13 Gen Z vibes, 89 tapes, about 4,450 songs, each tape ranked by YouTube views.
</p>

<p align="center">
  <a href="https://jhakhas-fm.vercel.app"><strong>jhakhas-fm.vercel.app</strong></a>
</p>

<p align="center">
  <a href="https://github.com/Abhishek764/jhakhas/actions/workflows/ci.yml"><img src="https://github.com/Abhishek764/jhakhas/actions/workflows/ci.yml/badge.svg" alt="CI status" /></a>
  <a href="https://jhakhas-fm.vercel.app"><img src="https://img.shields.io/github/deployments/Abhishek764/jhakhas/Production?label=vercel&logo=vercel" alt="Vercel deployment status" /></a>
  <a href="https://github.com/Abhishek764/jhakhas/releases/latest"><img src="https://img.shields.io/github/v/release/Abhishek764/jhakhas" alt="Latest release" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/Abhishek764/jhakhas" alt="MIT license" /></a>
</p>

<p align="center">
  <img src="docs/screenshots/home.jpg" alt="The Jhakhas home page: झक्कास over the background video, with the liquid-glass player docked at the bottom" />
</p>

---

## What it is

Jhakhas is built around one idea: you shouldn't have to search for the song, you should pick the mood.

1. **Pick a vibe** from the home page, such as *Truck Driver Era*, *Bhojpuri Unhinged* or *Cigarettes After Sex Mode*.
2. **Pick a tape** inside it, such as *Bus Speaker Bangers* or *DJ Pe Bawaal*. Every vibe opens with **Viral on Reels**: only the songs blowing up on Instagram Reels right now.
3. **It plays the top 50**, ranked by YouTube views, straight through. The home page has its own radio too: the most-viewed viral songs across every vibe.

Every vibe has its own world: its own colours, display face, texture and a live WebGL background, so *Villain Era* storms with lightning and *Cigarettes After Sex Mode* turns an old record player.

## Screenshots

| Every vibe on the home page | A tape: its top 50 by views |
| --- | --- |
| ![The vibe grid, each card in its vibe's colours and face](docs/screenshots/vibes.jpg) | ![The Bus Speaker Bangers tape with its track list and player](docs/screenshots/tape.jpg) |

| A vibe and its tapes | On a phone |
| --- | --- |
| ![Villain Era with its tapes listed](docs/screenshots/vibe.jpg) | <img src="docs/screenshots/phone-tape.jpg" width="260" alt="The Viral on Reels tape on a phone, the player docked below" /> |

## Features

- **13 vibes, 89 tapes, about 4,450 songs.** Each tape is the 50 biggest songs for that mood by YouTube view count.
- **Viral on Reels** in every vibe: a tape of nothing but what's trending on Instagram Reels.
- **Liquid-glass player.** Clear glass with prismatic rainbow edges, a turning spectral rim while music plays, a glass seek knob and a glass-ring play button. In Chromium the backdrop refracts through an SVG lens.
- **Now playing, everywhere.** When the song changes, a card rises above the player, the track list scrolls to the new row, the browser tab shows the song, and lock-screen and headset controls work (Media Session API).
- **A theme per vibe.** 12 React Bits WebGL backgrounds, a pure CSS and SVG record player, and a full-screen video on the home page.
- **Installable (PWA).** "Install app" in Chrome and Edge, home-screen icons, and an offline-friendly service worker that caches covers.
- **Fast on cheap phones.** Lite mode switches on before the first paint (see below).
- **SEO:** per-page titles, descriptions and canonical URLs, Open Graph cards, `sitemap.xml`, `robots.txt`, and JSON-LD (`WebSite` and `MusicPlaylist` with every track).
- **Accessible:** keyboard-playable rows and transport, a seek slider with ARIA values, live-region announcements, `prefers-reduced-motion` and `prefers-reduced-transparency` honoured, and content readable without JavaScript.

## The vibes

| Vibe | What it is | Tapes (after Viral on Reels) | Background |
| --- | --- | --- | --- |
| [Truck Driver Era](https://jhakhas-fm.vercel.app/truck-driver-era) | Truck-wala 90s | Bus Speaker Bangers, Nasal Voice Rizz, Dhaba Pe Heartbreak, Udit Uncle Supremacy, Pind Di Highway, Nusrat at 3AM | Aurora |
| [Old Is Drip](https://jhakhas-fm.vercel.app/old-is-drip) | Vinyl & cassette era | Kishore Da Aura, OG Duo Goals, Pancham Coded, Ghazal & Chai Healing, Bappi Da Bling Era, Chamkila Lore | Iridescence |
| [Bollywood Slay](https://jhakhas-fm.vercel.app/bollywood-slay) | Bollywood party bangers | Sangeet Main Character, Club Mein Aura Farming, Item Song Supremacy, Remix Brainrot, Yo Yo Era, Garba Gang | Balatro |
| [Angreji Vibe Check](https://jhakhas-fm.vercel.app/angreji-vibe-check) | English top hits | Trending Rn, Y2K Nostalgia, Bars Only, Boomer Bangers, Touch Grass Chill, Emo Phase Never Ended | Threads |
| [Dopamine Drive](https://jhakhas-fm.vercel.app/dopamine-drive) | Infinity-speed car EDM | Festival Core, Phonk Mode, Bass Kills Speaker, 3AM Highway Trance, Desi Drop Hits, No Brakes DnB | Galaxy |
| [Bhojpuri Unhinged](https://jhakhas-fm.vercel.app/bhojpuri-unhinged) | Bhojpuri | DJ Pe Bawaal, Bhojpuri Rizz, Holi Mein Chaos, Chhath Vibes, OG Bhojpuri Lore, Village Core | Plasma |
| [Villain Era](https://jhakhas-fm.vercel.app/villain-era) | Badmashi songs | Jatt Mode, Haryanvi Chhora Aura, Bihari Dabangg, Multiverse Villain | Lightning |
| [Situationship Hours](https://jhakhas-fm.vercel.app/situationship-hours) | Slow, smoky, late-night | Smoke & Slowcore, Sad Girl Autumn, Desi Soft Launch, Bedroom Pop Delulu, 3AM Overthinking, Rain on Window | Particles |
| [Heartbreak Arc](https://jhakhas-fm.vercel.app/heartbreak-arc) | Dil toota | Arijit Crying Club, Bewafa Lore, Punjabi Heartbreak, Ex Ka Status Song, Moving On Speedrun, English Sad Hours | Orb |
| [Gym Rat Aura](https://jhakhas-fm.vercel.app/gym-rat-aura) | Gym | PR Day Phonk, Desi Gym Josh, Hip-hop Pump, Cardio Speedrun, Sigma Grindset, Cooldown Stretch | Ripple grid |
| [Lock In Mode](https://jhakhas-fm.vercel.app/lock-in-mode) | Study & focus | Lo-fi Lock In, Desi Lo-fi Padhai, Exam Night Grind, Piano Brain, Brown Noise Focus, Pomodoro Beats | Dark veil |
| [Rizz Hours](https://jhakhas-fm.vercel.app/rizz-hours) | Romantic | Arijit Romance Era, 90s Love Letters, Punjabi Rizz, Shaadi Wala Pyaar, Delulu Love Songs, Long Drive Pyaar | Liquid chrome |
| [Cigarettes After Sex Mode](https://jhakhas-fm.vercel.app/cigarettes-after-sex-mode) | CAS, Lord Huron and slow cuddle songs | Every CAS Song, Lord Huron Lore, Cuddle Core, Wicked Game Energy, Slowed & Smoked, CAS Adjacent | Record player |

## How the songs are picked

The catalog is built offline by `scripts/build-catalog.mjs` and committed as JSON under `src/data/catalog/<vibe>/<tape>.json`, so the site itself never calls YouTube's search. No API key is needed: the script reads the `ytInitialData` that YouTube's own search and playlist pages carry.

For each tape:

1. **Pinned playlists first.** A tape can name hand-picked YouTube playlists (`playlists` in `categories.ts`). *Bus Speaker Bangers* is built from an "Indian Bus Driver's Playlist". If those hold 50 songs, nothing else is searched.
2. **Reels search.** "instagram reels trending <vibe> songs" finds the playlists people make of what's viral now.
3. **The tape's own search** finds playlists made for that exact vibe.
4. **Pool, merge, rank.** Every song from those playlists goes into one pool. Repeats (same video, or the same song re-uploaded) keep the upload with the most views. The pool is sorted by view count and the top 50 are kept.
5. **Clean-up.** Compilations, jukeboxes, mashups, status clips (under 75 s) and hour-long uploads are dropped. Titles are cleaned by `scripts/parse-title.mjs`, which reads label-style uploads like

   ```text
   #Video | पियर फराक वाली | #Pawan Singh | Piyar Farak Wali | New Bhojpuri Song 2023
   ```

   as **Piyar Farak Wali** by **Pawan Singh**. It finds the Latin twin of the Devanagari title by matching each word's first sound, takes the singer from the `#tag`, and turns "Artist - Song" around when the artist is the channel.

**Viral on Reels** tapes use only the Reels searches (`viralOnly`). Single-artist tapes (*Every CAS Song*, *Lord Huron Lore*) keep only songs by that artist (`match`) and drop fan edits (`exclude`).

```bash
npm run catalog                              # build tapes that don't exist yet
npm run catalog -- --force                   # rebuild everything (about 15 minutes)
npm run catalog -- --force villain-era       # one vibe
npm run catalog -- --force villain-era/jatt-mode   # one tape
```

## Tech stack

| | |
| --- | --- |
| Framework | [Next.js 15](https://nextjs.org) App Router, React 19, TypeScript, Turbopack in dev |
| Styling | [Tailwind CSS v4](https://tailwindcss.com), CSS custom properties for every theme |
| Motion | [GSAP 3](https://gsap.com) (SplitText, ScrollTrigger), [Lenis](https://lenis.darkroom.engineering) smooth scroll, CSS keyframes |
| WebGL | [React Bits](https://reactbits.dev) backgrounds (raw WebGL and [OGL](https://github.com/oframe/ogl)) |
| UI pieces | [Magic UI](https://magicui.design) Marquee, MagicCard, ShimmerButton |
| Playback | YouTube IFrame API: a hidden player, audio only |
| Hosting | [Vercel](https://vercel.com), static pages for every route |

Every one of the 105 pages (home, 13 vibes, 89 tapes, sitemap, robots) is pre-rendered at build time.

## Lite mode: low-end devices

An inline script in `<head>` runs before the first paint and sets `<html data-lite>` when the device has **4 or fewer CPU cores**, **4 GB or less of memory**, **Data Saver** on, a **2G** connection, or **reduced motion** requested. In lite mode:

- WebGL backgrounds are never loaded; a still wash in the vibe's colours shows instead.
- The home video stays a still poster.
- Glass loses its backdrop blur and lens and becomes a solid tint.
- Film grain, the sheen, the spinning rim and halo, the ticker and texture animations stop.
- Scrolling is native instead of Lenis.

On every device:
- The YouTube player script (about 1 MB) loads only when the page is idle or on the first tap.
- WebGL layers mount after idle and are capped at a device pixel ratio of 1.
- Each background is its own code chunk.
- Covers use YouTube's smaller thumbnails.

## Project structure

```text
src/
  app/
    page.tsx                  home: video, title, vibe ticker, vibe grid, radio deck
    [category]/page.tsx       a vibe: its tapes as rows
    [category]/[sub]/page.tsx a tape: hero, 50-song track list, docked player
    layout.tsx                fonts, metadata, boot script (js class and lite mode)
    globals.css               tokens, themes, liquid glass, lite mode, record player
    sitemap.ts, robots.ts, opengraph-image.tsx
  components/
    Player.tsx                liquid-glass YouTube audio player
    TapeView.tsx, HomeDeck.tsx, NowPlayingToast.tsx
    ThemeBackground.tsx       picks the WebGL, video or still background
    VideoBackground.tsx, VinylPlayer.tsx, LiquidLens.tsx
    bits/                     React Bits WebGL backgrounds
    magicui/                  Magic UI components
  data/
    categories.ts             every vibe, tape, theme and search
    catalog/                  the built tapes (JSON)
  lib/
    catalog.ts                loads and tidies tapes (server only)
    device.ts                 lite-mode check
scripts/
  build-catalog.mjs           YouTube scraper and ranker
  parse-title.mjs             upload-title parser
public/
  video/                      home background video and poster
  icon.svg, icon-*.png, site.webmanifest, sw.js
docs/
  screenshots/                README images
  social-preview.png          GitHub social preview (1200 x 630)
```

## Run it locally

Needs Node 20.9 or newer; Node 22 is recommended, and the catalog script needs 22.6+ for TypeScript imports.

```bash
npm install
npm run dev          # http://localhost:3000
npm run build        # production build
npm run start        # serve the build
npm run lint         # eslint
npm run typecheck    # tsc --noEmit
```

## Add or change a vibe

Everything lives in [`src/data/categories.ts`](src/data/categories.ts).

```ts
{
  slug: "bus-speaker-bangers",
  name: "Bus Speaker Bangers",
  hint: "What the bus driver plays: 90s Bollywood",
  playlists: ["PL0umg_TNpoZTTdZVIi5tfX69pRmoMFGna"], // optional: hand-picked YouTube playlists
  query: "indian bus driver playlist 90s hindi songs", // YouTube playlist search
  reels: false,                                        // skip the Reels search
}
```

Then build the tape and the site:

```bash
npm run catalog -- --force truck-driver-era/bus-speaker-bangers
npm run build
```

A vibe's look is its `theme`: base, accent and on-accent colours, a display face (`display`, `serif`, `heavy`, `round`, `mono`), a texture overlay, and a background (`{ kind: "galaxy", props: {...} }`).

## Deploy

The repository deploys to Vercel: every push to `main` builds and publishes production. Set `NEXT_PUBLIC_SITE_URL` if the site moves to another domain; canonical URLs, the sitemap and Open Graph cards all read it.

## Credits

- Songs play from YouTube through its official embedded player; every song, cover and video belongs to its artist and label. Jhakhas hosts no audio.
- WebGL backgrounds adapted from [React Bits](https://reactbits.dev) (MIT); UI pieces from [Magic UI](https://magicui.design) (MIT).
- Fonts from Google Fonts: Bricolage Grotesque, Anton, Instrument Serif, Unbounded, Space Mono, Baloo 2.
- The home-page background video was supplied by the project owner; replace `public/video/hero.mp4` and `hero-poster.jpg` to change it.

## Contributing

Ideas for a vibe or a tape, wrong songs and bugs are all welcome: see [CONTRIBUTING.md](CONTRIBUTING.md). Changes are listed in [CHANGELOG.md](CHANGELOG.md); security reports go through [SECURITY.md](SECURITY.md).

## License

[MIT](LICENSE)
