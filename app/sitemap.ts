import type { MetadataRoute } from "next";
import { canonicalLanguages, indexable, locales, productionSiteUrl, siteUrl } from "@/config/site";

export default function sitemap(): MetadataRoute.Sitemap {
  // Never emit an empty urlset or list a preview hostname.
  const origin = indexable ? siteUrl : productionSiteUrl;
  return locales.map((locale) => ({
    url: `${origin}/${locale}`,
    alternates: { languages: canonicalLanguages(origin) },
  }));
}
