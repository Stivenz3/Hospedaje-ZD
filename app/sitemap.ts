import type { MetadataRoute } from "next";
import { canonicalLanguages, indexable, locales, siteUrl } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = siteUrl;
  if (!origin || !indexable) return [];
  return locales.map((locale) => ({
    url: `${origin}/${locale}`,
    alternates: { languages: canonicalLanguages(origin) },
  }));
}
