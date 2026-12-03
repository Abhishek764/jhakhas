import type { MetadataRoute } from "next";
import { categories } from "@/data/categories";
import { site } from "@/data/site";

/** Every page: home, each vibe and each of its tapes. */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: site.url, lastModified: now, changeFrequency: "weekly", priority: 1 },
    ...categories.flatMap((c) => [
      { url: `${site.url}/${c.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8 },
      ...c.subs.map((s) => ({
        url: `${site.url}/${c.slug}/${s.slug}`,
        lastModified: now,
        changeFrequency: "weekly" as const,
        priority: s.viralOnly ? 0.8 : 0.6,
      })),
    ]),
  ];
}
