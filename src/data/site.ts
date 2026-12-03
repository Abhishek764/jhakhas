/** Single place to edit branding. */
export const site = {
  name: "Jhakhas",
  tagline: "Pick a vibe. Get a Top 50. Gen Z categories for desi ears.",
  /** Search and link-preview description. */
  description:
    "Free desi music by vibe: pick a Gen Z category like Truck Driver Era, Bhojpuri Unhinged or Villain Era and play its top 50 songs, ranked by YouTube views, with what's viral on Instagram Reels.",
  keywords: [
    "desi music",
    "bollywood songs",
    "top 50 songs",
    "viral reels songs",
    "instagram reels trending songs",
    "bhojpuri dj songs",
    "punjabi songs",
    "90s bollywood songs",
    "gym songs",
    "cigarettes after sex",
    "music by mood",
  ],
  /** Production address: the Vercel project's domain. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://jhakhas-fm.vercel.app",
  twitterCreator: "",
  /** Source of truth for src/data/tracks.json (the "Bus Speaker Bangers" tape). */
  youtubePlaylistUrl:
    "https://www.youtube.com/playlist?list=PLNvf390Tdn9_g9A68Pgk_6ElwjacBNmxO",
  /** Optional: leave empty to hide the Spotify pill. */
  spotifyPlaylistUrl: "",
} as const;
