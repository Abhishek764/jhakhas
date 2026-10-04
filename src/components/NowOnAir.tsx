import { chipClass } from "@/components/chrome";

/**
 * Top-centre status chip.
 *
 * Deliberately shows a real number (playlist size) rather than a fabricated
 * "N online" counter. To show genuine presence instead, replace `count`/`label`
 * with a subscription to a presence backend (Durable Object, Ably, Supabase
 * realtime) and make this a client component.
 */
export default function NowOnAir({ count }: { count: number }) {
  return (
    <div className={chipClass} aria-live="polite">
      {/* The dot is the only animated element here: a real "live" indicator. */}
      <span className="relative flex h-2 w-2">
        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-bus-green opacity-60 motion-reduce:hidden" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-bus-green" />
      </span>
      <span>
        <span className="tabular-nums">{count}</span>
        <span className="hidden sm:inline"> tracks on the tape</span>
        <span className="sm:hidden"> tracks</span>
      </span>
    </div>
  );
}
