export type Track = {
  /** Stable key. Same as youtubeId for YouTube-sourced tracks. */
  id: string;
  youtubeId: string;
  title: string;
  artist: string;
  /** Local path under /public, e.g. "/covers/<youtubeId>.jpg". */
  cover: string;
  /** Seconds to skip at the head of the video (intros, static title cards). */
  startAt?: number;
  /** Trending on Instagram Reels right now (scripts/build-catalog.mjs). */
  viral?: boolean;
  /** YouTube view count when the catalog was built; tapes are ranked by it. */
  views?: number;
};
