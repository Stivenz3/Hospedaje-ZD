import type { MetadataRoute } from "next";
import { indexable, siteUrl } from "@/config/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    ...(indexable && siteUrl ? { sitemap: `${siteUrl}/sitemap.xml` } : {}),
  };
}
