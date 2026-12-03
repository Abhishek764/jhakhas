import type { CSSProperties } from "react";
import Link from "next/link";
import { MagicCard } from "@/components/magicui/magic-card";
import ReelsIcon, { isViralSub } from "@/components/ReelsIcon";
import { themeVars } from "@/components/ThemeScope";
import type { Category } from "@/data/categories";
import { smallCover } from "@/lib/cover";
import { cn } from "@/lib/utils";

/**
 * One vibe on the home grid. Wears its own category's colours and display
 * face, with a Magic UI spotlight that follows the pointer.
 */
export default function CategoryCard({
  category,
  covers,
  className,
  eager = false,
}: {
  category: Category;
  /** A few real covers from the category's tapes. */
  covers: string[];
  className?: string;
  /** First card on the page: load its covers straight away. */
  eager?: boolean;
}) {
  const { theme } = category;
  return (
    <Link
      href={`/${category.slug}`}
      data-reveal
      data-font={theme.font}
      style={{ ...themeVars(theme), "--color-background": theme.base } as CSSProperties}
      className={cn("group block rounded-3xl outline-offset-4 transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-1.5", className)}
    >
      <MagicCard
        className="h-full rounded-3xl"
        gradientColor={theme.accent}
        gradientOpacity={0.14}
        gradientFrom={theme.accent}
        gradientTo={theme.accent2}
        gradientSize={260}
      >
        <div className="relative flex h-full min-h-[17rem] flex-col overflow-hidden rounded-[inherit] p-6">
          {/* The category's own ground and texture; its covers carry the picture. */}
          <div aria-hidden="true" className="absolute inset-0" style={{ backgroundColor: theme.base }}>
            {theme.overlay !== "none" && theme.overlay !== "vinyl" && (
              <div className={cn("absolute inset-0 opacity-60", `overlay-${theme.overlay}`)} />
            )}
            <div className="absolute inset-x-0 top-0 h-[3px] bg-(--t-accent)" />
          </div>

          <div className="relative flex items-start justify-between gap-3">
            <span className="flex -space-x-3">
              {covers.map((src, i) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  key={src}
                  src={smallCover(src)}
                  alt=""
                  loading={eager ? "eager" : "lazy"}
                  fetchPriority={eager && i === 0 ? "high" : undefined}
                  className="h-12 w-12 rounded-full object-cover ring-2 ring-(--t-base)"
                />
              ))}
            </span>
            <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-white/15 text-white/70 transition-colors duration-300 group-hover:border-transparent group-hover:bg-(--t-accent) group-hover:text-(--t-on-accent)">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="-rotate-45 transition-transform duration-300 group-hover:rotate-0">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </span>
          </div>

          <div className="relative mt-auto pt-10">
            <h3 className="display-head font-theme text-[2.4rem] leading-[0.95] text-white sm:text-[2.6rem]">{category.name}</h3>
            <p className="mt-3 max-w-[34ch] text-[15px] leading-relaxed text-white/70">
              {category.hint}. {category.tagline}
            </p>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {category.subs.slice(0, 3).map((sub) => (
                isViralSub(sub) ? (
                  <span key={sub.slug} className="viral-pill px-2.5 py-1 text-[12px] font-medium">
                    <ReelsIcon size={12} />
                    {sub.name}
                  </span>
                ) : (
                  <span key={sub.slug} className="rounded-full border border-white/12 px-2.5 py-1 text-[12px] text-white/80">
                    {sub.name}
                  </span>
                )
              ))}
              {category.subs.length > 3 && (
                <span className="rounded-full px-2 py-1 text-[12px] text-white/70">+{category.subs.length - 3} more</span>
              )}
            </div>
          </div>
        </div>
      </MagicCard>
    </Link>
  );
}
