# Changelog

All notable changes to Jhakhas. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [1.0.0] - 2026-12-03

The single-tape jukebox becomes Jhakhas: 13 Gen Z vibes, 89 tapes and about 4,450 songs.

### Added

- 13 vibes, each with its own colours, display face, texture and background: 12 React Bits WebGL scenes and a CSS record player.
- 89 tapes of 50 songs each, ranked by YouTube view count, with a **Viral on Reels** tape in every vibe.
- Catalog builder (`npm run catalog`): scrapes YouTube search and playlist pages without an API key, pools pinned playlists, Reels searches and the tape's own search, merges repeats and keeps the 50 most viewed.
- Upload-title parser that turns label uploads such as `#Video | Hindi title | #Singer | Latin title` into a clean title and singer.
- Bus Speaker Bangers pinned to the Indian Bus Driver's Playlist.
- Home page with a full-screen background video, the title in Devanagari, a vibe ticker, the vibe grid and a radio of the 50 most-viewed viral songs.
- Liquid-glass player: prismatic rainbow edges, a turning spectral rim while playing, a glass seek knob, a glass-ring play button, a live waveform and Chromium-only lens refraction.
- A now-playing card when the song changes, auto-scroll to the playing row, the song in the tab title, and lock-screen and headset controls through the Media Session API.
- View counts on every track row.
- Four-dot logo, lowercase wordmark and matching app icons.
- Installable PWA with a service worker that caches covers.
- Lite mode for low-end devices (4 or fewer cores, 4 GB or less memory, Data Saver, 2G or reduced motion): no WebGL, a still video poster, no blur or grain, native scroll.
- SEO: per-page metadata and canonical URLs, Open Graph card, `sitemap.xml`, `robots.txt`, and JSON-LD (`WebSite`, `MusicPlaylist`).
- Phone, tablet and desktop layouts.
- README screenshots, contributing guide, security policy, issue and pull request templates, and Dependabot.

### Changed

- Production moved to [jhakhas-fm.vercel.app](https://jhakhas-fm.vercel.app).
- Next.js 15.5.29 and PostCSS 8.5.34; `npm audit` reports no vulnerabilities.

### Removed

- The single local tape (`src/data/tracks.json`), its 100 downloaded covers and the scripts that built it.
- The old Horn OK Please logo, the now-on-air strip, platform links and the unused LightRays background.

## [0.1.0] - 2026-10-05

Horn OK Please FM: one jukebox of 90s Bollywood songs that play on Indian buses.

### Added

- A single 100-track tape built from three YouTube playlists, with covers downloaded at build time.
- YouTube-embedded audio player.
- Truck-art theme with glass surfaces and an Aurora WebGL background.

[Unreleased]: https://github.com/Abhishek764/jhakhas/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/Abhishek764/jhakhas/compare/v0.1.0...v1.0.0
[0.1.0]: https://github.com/Abhishek764/jhakhas/releases/tag/v0.1.0
