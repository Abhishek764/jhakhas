import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ReelsIcon, { isViralSub } from "@/components/ReelsIcon";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SplitReveal from "@/components/SplitReveal";
import TapeView from "@/components/TapeView";
import ThemeBackground from "@/components/ThemeBackground";
import ThemeScope from "@/components/ThemeScope";
import { categories, getCategory, getSub } from "@/data/categories";
import { site } from "@/data/site";
import { loadTape } from "@/lib/catalog";

type Params = { params: Promise<{ category: string; sub: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.flatMap((c) => c.subs.map((s) => ({ category: c.slug, sub: s.slug })));
}

async function resolve(params: Params["params"]) {
  const { category: cSlug, sub: sSlug } = await params;
  const category = getCategory(cSlug);
  const sub = category && getSub(category, sSlug);
  return category && sub ? { category, sub } : null;
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const found = await resolve(params);
  if (!found) return {};
  const { category, sub } = found;
  const path = `/${category.slug}/${sub.slug}`;
  const description = `${sub.hint}: the top 50 songs ranked by YouTube views, from ${category.name} on ${site.name}. Free to play.`;
  return {
    title: `${sub.name} (${sub.hint})`,
    description,
    alternates: { canonical: path },
    openGraph: { title: `${sub.name} | ${site.name}`, description, url: path, type: "music.playlist" },
  };
}

export default async function SubPage({ params }: Params) {
  const found = await resolve(params);
  if (!found) notFound();
  const { category, sub } = found;
  const tracks = await loadTape(category, sub);
  const siblings = category.subs.filter((s) => s.slug !== sub.slug);

  return (
    <ThemeScope theme={category.theme}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "MusicPlaylist",
          name: `${sub.name}: ${sub.hint}`,
          url: `${site.url}/${category.slug}/${sub.slug}`,
          numTracks: tracks.length,
          isPartOf: { "@type": "WebSite", name: site.name, url: site.url },
          track: tracks.map((t, i) => ({
            "@type": "MusicRecording",
            position: i + 1,
            name: t.title,
            byArtist: { "@type": "MusicGroup", name: t.artist },
            url: `https://www.youtube.com/watch?v=${t.youtubeId}`,
          })),
        }}
      />
      <ThemeBackground bg={category.theme.bg} overlay={category.theme.overlay} opacity={category.theme.bgOpacity} />
      <SiteHeader back={{ href: `/${category.slug}`, label: category.name }} />

      <main className="mx-auto w-full max-w-4xl flex-1 px-5 sm:px-8">
        {tracks.length > 0 ? (
          <TapeView
            tracks={tracks}
            intro={
              <>
                <SplitReveal as="h1" className="display-head font-theme text-[clamp(3rem,10vw,7.5rem)] leading-[0.9] text-white">
                  {sub.name}
                </SplitReveal>
                <p className="mt-5 max-w-[46ch] text-[clamp(1.05rem,1.8vw,1.25rem)] leading-relaxed text-white/70">
                  {sub.hint}. The {tracks.length} biggest by YouTube views, straight through.
                </p>
              </>
            }
          />
        ) : (
          <section className="flex min-h-[60dvh] flex-col justify-center pb-10">
            <SplitReveal as="h1" className="display-head font-theme text-[clamp(3rem,10vw,7.5rem)] leading-[0.9] text-white">
              {sub.name}
            </SplitReveal>
            <p className="mt-5 max-w-[46ch] text-[clamp(1.05rem,1.8vw,1.25rem)] leading-relaxed text-white/70">
              {sub.hint}. This tape is still being recorded.
            </p>
          </section>
        )}

        <nav aria-label={`More from ${category.name}`} className="pb-16">
          <h2 className="display-head font-theme mb-4 text-[clamp(1.6rem,3vw,2.2rem)] leading-none text-(--t-accent)">
            More from {category.name}
          </h2>
          <ul className="flex flex-wrap gap-2">
            {siblings.map((s) => (
              <li key={s.slug}>
                <Link
                  href={`/${category.slug}/${s.slug}`}
                  className={
                    isViralSub(s)
                      ? "viral-pill px-4 py-2.5 text-[15px] font-medium transition-colors duration-200 hover:bg-(--t-accent) hover:text-(--t-on-accent)"
                      : "glass-chip inline-block rounded-full px-4 py-2.5 text-[15px] text-white/85 transition-colors duration-200 hover:bg-white/10 hover:text-white"
                  }
                >
                  {isViralSub(s) && <ReelsIcon size={15} />}
                  {s.name}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </main>

      <div className="pb-64">
        <SiteFooter />
      </div>
    </ThemeScope>
  );
}
