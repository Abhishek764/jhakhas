import { chipClass } from "@/components/chrome";
import { site } from "@/data/site";

const arrow = (
  <svg
    width="12"
    height="12"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    className="-rotate-45 opacity-50 transition group-hover:opacity-100"
  >
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

const linkClass = `${chipClass} group hover:border-white/25 hover:bg-white/10 active:scale-[0.97]`;

export default function PlatformLinks() {
  return (
    <div className="flex items-center gap-2">
      {site.spotifyPlaylistUrl && (
        <a
          href={site.spotifyPlaylistUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
          aria-label="Open on Spotify"
        >
          <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.42 1.56-.299.421-1.02.599-1.559.3z" />
          </svg>
          <span className="hidden sm:inline">Spotify</span>
          <span className="hidden sm:inline-flex">{arrow}</span>
        </a>
      )}

      <a
        href={site.youtubePlaylistUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={linkClass}
        aria-label="Open on YouTube Music"
      >
        <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12 0C5.376 0 0 5.376 0 12s5.376 12 12 12 12-5.376 12-12S18.624 0 12 0zm0 19.104c-3.924 0-7.104-3.18-7.104-7.104S8.076 4.896 12 4.896s7.104 3.18 7.104 7.104-3.18 7.104-7.104 7.104zm0-13.332c-3.432 0-6.228 2.796-6.228 6.228S8.568 18.228 12 18.228s6.228-2.796 6.228-6.228S15.432 5.772 12 5.772zM9.684 15.54V8.46L15.816 12l-6.132 3.54z" />
        </svg>
        <span className="hidden sm:inline">YT Music</span>
        <span className="hidden sm:inline-flex">{arrow}</span>
      </a>
    </div>
  );
}
