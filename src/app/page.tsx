import Link from "next/link";
import { preload } from "react-dom";
import CategoryCard from "@/components/CategoryCard";
import HomeDeck from "@/components/HomeDeck";
import JsonLd from "@/components/JsonLd";
import ScrollReveal from "@/components/ScrollReveal";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import ThemeBackground from "@/components/ThemeBackground";
import ThemeScope, { themeVars } from "@/components/ThemeScope";
import { Marquee } from "@/components/magicui/marquee";
import { categories, totalSubs, type Theme } from "@/data/categories";
import { site } from "@/data/site";
import type { Track } from "@/data/types";
import { loadTape, summarise } from "@/lib/catalog";

/** The lobby: a marbled neon ink film behind everything, gold and pink on top. */
const homeTheme: Theme = {
  base: "#02030c",
  accent: "#ffcf1a",
  accent2: "#ff4fb3",
  onAccent: "#140f00",
  font: "heavy",
  overlay: "none",
  bgOpacity: 1,
  bg: { kind: "video", props: { src: "/video/hero.mp4", poster: "/video/hero-poster.jpg" } },
};

/** The lobby radio: the most-viewed viral songs across every vibe, one each. */
async function viralMix(): Promise<Track[]> {
  const tapes = await Promise.all(
    categories.map((c) => {
      const viral = c.subs.find((s) => s.viralOnly?.length);
      return viral ? loadTape(c, viral) : Promise.resolve([] as Track[]);
    }),
  );
  const seen = new Set<string>();
  return tapes
    .flat()
    .sort((a, b) => (b.views ?? 0) - (a.views ?? 0))
    .filter((t) => {
      const key = t.title.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
      if (seen.has(t.youtubeId) || seen.has(key)) return false;
      seen.add(t.youtubeId);
      seen.add(key);
      return true;
    })
    .slice(0, 50);
}

export default async function Home() {
  const summaries = await Promise.all(categories.map((c) => summarise(c)));
  const totalSongs = summaries.reduce(
    (n, s) => n + Object.values(s).reduce((m, t) => m + t.count, 0),
    0,
  );

  const mix = await viralMix();
  preload("/video/hero-poster.jpg", { as: "image", fetchPriority: "high" });

  const half = Math.ceil(categories.length / 2);
  const rows = [categories.slice(0, half), categories.slice(half)];

  return (
    <ThemeScope theme={homeTheme}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          name: site.name,
          alternateName: "झक्कास",
          url: site.url,
          description: site.description,
          inLanguage: ["en-IN", "hi-IN"],
          hasPart: categories.map((c) => ({ "@type": "CollectionPage", name: c.name, url: `${site.url}/${c.slug}` })),
        }}
      />
      <ThemeBackground bg={homeTheme.bg} opacity={homeTheme.bgOpacity} />
      <SiteHeader />

      <main className="flex flex-1 flex-col">
        {/* One screen: the film, a sign-painted title, the deck docked below. */}
        <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] flex-col items-center justify-center px-5 pb-64 pt-6 text-center">
          {/* A soft shade behind the words so they read over the brightest ink. */}
          <div aria-hidden="true" className="hero-scrim pointer-events-none absolute inset-0 -z-10" />
          <h1 className="sr-only">Jhakhas: pick a vibe, play its top 50</h1>
          {/* Not split into letters: that would break the conjunct in क्क. */}
          <p
            lang="hi"
            aria-hidden="true"
            className="title-rise font-deva text-[clamp(5.5rem,24vw,17rem)] leading-[0.95] text-white drop-shadow-[0_8px_40px_var(--shade)]"
          >
            झक्कास
          </p>
          <p className="mt-2 max-w-[28ch] text-balance sm:max-w-none text-[clamp(1.1rem,2.4vw,1.5rem)] font-medium leading-snug text-white drop-shadow-[0_2px_16px_var(--shade)]">
            Pick a vibe. Hear its top 50, ranked by views.
          </p>
          <a
            href="#vibes"
            className="mt-8 inline-flex items-center rounded-full bg-white px-7 py-3.5 text-[16px] font-semibold text-black transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-px"
          >
            Choose your vibe
          </a>
          <p className="mt-5 text-[14px] font-medium text-white/90 drop-shadow-[0_1px_8px_var(--shade-strong)]">
            {totalSubs} tapes, {categories.length} vibes, {totalSongs.toLocaleString("en-IN")} songs
          </p>
        </section>

        {/* Every vibe on a ticker, each in its own colour and face. */}
        <nav aria-label="All vibes" className="relative -rotate-[1.5deg] py-4">
          {rows.map((row, r) => (
            <Marquee key={r} reverse={r === 1} pauseOnHover className="py-1.5 [--duration:38s] [--gap:0.75rem]">
              {row.map((c) => (
                <Link
                  key={c.slug}
                  href={`/${c.slug}`}
                  data-font={c.theme.font}
                  style={themeVars(c.theme)}
                  className="glass-chip whitespace-nowrap rounded-full px-5 py-2.5 transition-transform duration-200 hover:scale-[1.04]"
                >
                  <span className="font-theme text-[clamp(1.1rem,2.4vw,1.6rem)] text-(--t-accent)">{c.name}</span>
                </Link>
              ))}
            </Marquee>
          ))}
        </nav>

        <section id="vibes" aria-labelledby="vibes-head" className="mx-auto w-full max-w-7xl scroll-mt-6 px-4 pb-24 pt-20 sm:px-6">
          <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
            <h2 id="vibes-head" className="display-head font-heavy text-[clamp(2.6rem,7vw,5rem)] uppercase leading-[0.9]">
              Choose your era
            </h2>
            <p className="max-w-[34ch] text-[16px] leading-relaxed text-white/60">
              Each vibe opens into its own tapes. Tap one and it plays the top 50 straight through.
            </p>
          </div>

          <ScrollReveal className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, i) => (
              <CategoryCard
                key={category.slug}
                category={category}
                eager={i === 0}
                covers={Object.values(summaries[i]).flatMap((s) => s.covers.slice(0, 1)).slice(0, 4)}
                // First and last span two columns so 13 cards end on a full row.
                className={
                  i === 0 ? "lg:col-span-2" : i === categories.length - 1 ? "sm:col-span-2" : undefined
                }
              />
            ))}
          </ScrollReveal>
        </section>
      </main>

      <div className="pb-64">
        <SiteFooter />
      </div>
      <HomeDeck tracks={mix} />
    </ThemeScope>
  );
}
