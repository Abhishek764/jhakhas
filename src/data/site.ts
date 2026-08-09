/** Single place to edit branding and outbound playlist links. */
export const site = {
  name: "Horn OK Please",
  tagline: "90s Bollywood bangers that play on Indian buses at 2am.",
  url: "https://example.com",
  twitterCreator: "",
  /** Source of truth for src/data/tracks.json — see scripts/build-playlist.mjs. */
  youtubePlaylistUrl:
    "https://www.youtube.com/playlist?list=PLNvf390Tdn9_g9A68Pgk_6ElwjacBNmxO",
  /** Optional: leave empty to hide the Spotify pill. */
  spotifyPlaylistUrl: "",
} as const;
