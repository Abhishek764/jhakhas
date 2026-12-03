/** A reel: a rounded frame with a play mark, for the "Viral on Reels" pill. */
export default function ReelsIcon({ size = 14 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M3 8.5h18M8.5 3l2.5 5.5M14.5 3 17 8.5" />
      <path d="M10.2 12.2v5l4.3-2.5z" fill="currentColor" />
    </svg>
  );
}

/** True for the per-category tape that holds only songs viral on Reels. */
export const isViralSub = (sub: { viralOnly?: string[] }) => Boolean(sub.viralOnly?.length);
