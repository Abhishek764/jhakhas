import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ReelsIcon, { isViralSub } from "@/components/ReelsIcon";
import ScrollReveal from "@/components/ScrollReveal";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SplitReveal from "@/components/SplitReveal";
import ThemeBackground from "@/components/ThemeBackground";
import ThemeScope, { themeVars } from "@/components/ThemeScope";
import { categories, getCategory } from "@/data/categories";
import { site } from "@/data/site";
import { summarise } from "@/lib/catalog";
import { smallCover } from "@/lib/cover";

type Params = { params: Promise<{ category: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const category = getCategory((await params).category);
  if (!category) return {};
  const description = `${category.hint}. ${category.tagline} ${category.subs.length} top 50 tapes on ${site.name}.`;
  return {
    title: `${category.name}: ${category.hint}`,
    description,
    alternates: { canonical: `/${category.slug}` },
    openGraph: { title: `${category.name} | ${site.name}`, description, url: `/${category.slug}` },
  };
}

export default async function CategoryPage({ params }: Params) {
  const category = getCategory((await params).category);
  if (!category) notFound();

  const summaries = await summarise(category);
  const position = categories.indexOf(category);
  const next = categories[(position + 1) % categories.length];

  return (
    <ThemeScope theme={category.theme}>
      <ThemeBackground bg={category.theme.bg} overlay={category.theme.overlay} opacity={category.theme.bgOpacity} />
      <SiteHeader back={{ href: "/", label: "All vibes" }} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 sm:px-8">
        <section className="flex min-h-[62dvh] flex-col justify-end pb-14 pt-16">
          <SplitReveal as="h1" className="display-head font-theme text-[clamp(3.6rem,12.5vw,10.5rem)] leading-[0.9] text-white">
            {category.name}
          </SplitReveal>
          <p className="mt-6 max-w-[46ch] text-[clamp(1.05rem,1.8vw,1.3rem)] leading-relaxed text-white/75">
            {category.hint}. {category.tagline}
          </p>
        </section>

        <section aria-labelledby="pick" className="pb-24">
          <h2 id="pick" className="display-head font-theme mb-6 text-[clamp(1.8rem,3.4vw,2.6rem)] leading-none text-(--t-accent)">
            {category.pickLabel}
          </h2>

          <ScrollReveal>
            <ol className="flex flex-col border-t border-white/12">
              {category.subs.map((sub, i) => {
                const summary = summaries[sub.slug];
                return (
                  <li key={sub.slug} data-reveal className="border-b border-white/12">
                    <Link
                      href={`/${category.slug}/${sub.slug}`}
                      className="group relative isolate flex items-center gap-4 overflow-hidden px-2 py-6 transition-colors duration-300 sm:gap-8 sm:px-4 sm:py-8 before:absolute before:inset-0 before:-z-10 before:origin-left before:scale-x-0 before:bg-(--t-accent) before:transition-transform before:duration-500 before:ease-[cubic-bezier(.7,0,.2,1)] hover:text-(--t-on-accent) hover:before:scale-x-100 focus-visible:text-(--t-on-accent) focus-visible:before:scale-x-100 motion-reduce:before:transition-none"
                    >
                      <span className="font-theme w-10 shrink-0 text-[clamp(1.2rem,2.4vw,1.8rem)] tabular-nums text-(--t-accent) transition-colors duration-300 group-hover:text-(--t-on-accent) sm:w-16">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        {isViralSub(sub) ? (
                          <span className="viral-pill font-theme px-4 py-1.5 text-[clamp(1.3rem,3.2vw,2.4rem)] leading-none transition-colors duration-300 group-hover:border-(--t-on-accent) group-hover:bg-transparent group-hover:text-(--t-on-accent) group-focus-visible:border-(--t-on-accent) group-focus-visible:text-(--t-on-accent) sm:px-6 sm:py-2.5">
                            <ReelsIcon size={22} />
                            {sub.name}
                          </span>
                        ) : (
                          <span className="display-head font-theme block text-[clamp(1.7rem,4.6vw,3.6rem)] leading-[0.95]">
                            {sub.name}
                          </span>
                        )}
                        <span className="mt-2 block text-[15px] opacity-60">{sub.hint}</span>
                      </span>
                      <span className="hidden shrink-0 items-center gap-4 sm:flex">
                        <span className="flex -space-x-4">
                          {summary.covers.map((src, c) => (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              key={src}
                              src={smallCover(src)}
                              alt=""
                              loading={i < 2 ? "eager" : "lazy"}
                              fetchPriority={i === 0 && c === 0 ? "high" : undefined}
                              className="h-14 w-14 rounded-full object-cover ring-2 ring-(--t-base) transition-transform duration-500 group-hover:translate-x-1"
                              style={{ transitionDelay: `${c * 40}ms` }}
                            />
                          ))}
                        </span>
                        <span className="w-20 text-right text-[14px] tabular-nums opacity-70">
                          {summary.count > 0 ? `${summary.count} songs` : "Soon"}
                        </span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ol>
          </ScrollReveal>
        </section>

        <section aria-label="Next vibe" className="pb-20">
          <Link
            href={`/${next.slug}`}
            data-font={next.theme.font}
            style={themeVars(next.theme)}
            className="group block rounded-3xl border border-white/12 p-8 transition-colors duration-300 hover:border-(--t-accent) sm:p-12"
          >
            <span className="block text-[15px] text-white/55">Next vibe</span>
            <span className="display-head font-theme mt-3 block text-[clamp(2.4rem,7vw,5.5rem)] leading-[0.92] text-(--t-accent) transition-transform duration-500 group-hover:translate-x-2 motion-reduce:transition-none">
              {next.name}
            </span>
            <span className="mt-3 block text-[15px] text-white/60">{next.tagline}</span>
          </Link>
        </section>
      </main>

      <SiteFooter />
    </ThemeScope>
  );
}
