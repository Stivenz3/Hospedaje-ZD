"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type { AnalyticsConfig } from "@/config/analytics";
import type { Locale } from "@/config/site";
import { startAnalytics } from "@/lib/analytics";

export function AnalyticsRuntime({ locale, config: { gaId, clarityId } }: { locale: Locale; config: AnalyticsConfig }) {
  const pathname = usePathname();
  useEffect(() => {
    if (pathname) startAnalytics({ gaId, clarityId }, locale);
  }, [pathname, locale, gaId, clarityId]);
  return null;
}
