# Horn OK Please

A single-page jukebox for the 90s Bollywood bangers that play on Indian buses at 2am.
Built after studying the structure of [saloon.wtf](https://saloon.wtf) — same architecture,
different content, own artwork and copy.

## Stack

- Next.js 15 (App Router, Turbopack) + React 19 + TypeScript
- Tailwind CSS v4 (via `@tailwindcss/postcss`), system font stack
- Playback: YouTube IFrame API driving a hidden player — audio only, no video shown

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build
npm run lint       # eslint
npm run typecheck  # tsc --noEmit
```

Node 20.9+ (CI runs 22).

## Changing the playlist

`src/data/tracks.json` is generated, not hand-edited. Point the script at any public
YouTube playlist:

```bash
npm run playlist -- "https://www.youtube.com/playlist?list=PLxxxxxxxx"
```

It scrapes the playlist page for video ids, pulls each title/channel from YouTube's public
oEmbed endpoint, downloads covers into `public/covers/`, and rewrites `tracks.json`.
No API key needed. For a hand-picked set, skip the playlist:

```bash
npm run playlist -- --ids dQw4w9WgXcQ,abcdefghijk
```

Titles are run through a cleaner that strips upload noise (`(Full Video)`, `| T-Series`,
`Lyrical HD`, decorative glyphs). If a track still reads badly, edit `cleanTitle()` in
`scripts/build-playlist.mjs` rather than patching the JSON — the JSON gets overwritten on
the next run.

Per-track `startAt` (seconds) is supported by the player if you want to skip a long intro;
add it manually to a track object.

## Branding

Everything user-facing lives in `src/data/site.ts`: name, tagline, canonical URL, and the
outbound playlist links. Set `spotifyPlaylistUrl` to a non-empty string to show the Spotify
pill; leave it empty and the pill is omitted. Update `url` before deploying — it is the
`metadataBase` for OG/Twitter tags and currently points at `https://example.com`.

The wordmark is `public/logo.svg` (hand-built truck-art panel, no external font needed).

## Backdrop

The hero background is pure CSS — layered gradients plus painted stripes, so the repo ships
with no photographic asset. To use a real photo instead:

1. Drop `public/bg.webp` (and optionally `public/bg.avif`) into place.
2. Add `hero-bg--photo` to the backdrop `div` in `src/app/page.tsx`.

The `@supports image-set()` rule in `globals.css` then takes over.

## Notes

- The top-centre pill shows the real playlist size, not a fabricated "N online" count.
  To show genuine presence, wire `NowOnAir` to a presence backend and make it a client
  component.
- Browsers block autoplay, so the play button stays disabled until the IFrame API reports
  ready, and the first play needs a click.
- Covers in `public/covers/` are YouTube thumbnails fetched by the script. Track audio is
  streamed from YouTube at play time; nothing is rehosted.

## Deploy

Static-friendly — the whole page prerenders. Any Next.js host works:

```bash
npx vercel        # or: npm run build && npm start
```

Set `site.url` in `src/data/site.ts` to the deployed origin first, or the OG/Twitter
image URLs will point at `example.com`.

## License

MIT — see [LICENSE](LICENSE). Applies to the code. Song audio and cover art belong to
their respective rights holders; this project links to YouTube and rehosts nothing.
