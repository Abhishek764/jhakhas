import { cn } from "@/lib/utils";

/**
 * The Jhakhas mark: four big dots in a square, the top-right one the odd one
 * out. On the pink app tile (public/icon.svg) it is solid black; on the dark
 * page it is drawn as a ring so it still reads.
 */
export function DotMark({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" className={cn("shrink-0", className)}>
      <circle cx="6" cy="6" r="4.6" className="logo-dot" />
      <circle cx="18" cy="6" r="3.85" className="logo-ring" />
      <circle cx="6" cy="18" r="4.6" className="logo-dot" />
      <circle cx="18" cy="18" r="4.6" className="logo-dot" />
    </svg>
  );
}

/** Lowercase, tightly set wordmark beside the mark: the whole logo. */
export default function Logo({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <DotMark />
      <span className="logo-word">jhakhas</span>
    </span>
  );
}
