import { isProductionBuild } from "./site";

export type AnalyticsConfig = { gaId?: string; clarityId?: string };

export function getAnalyticsConfig(): AnalyticsConfig {
  const mode = process.env.NEXT_PUBLIC_ANALYTICS_ENABLED;
  // `test` is an explicit opt-in outside production, not a preview default.
  if (!(mode === "test" || (mode === "true" && isProductionBuild))) return {};
  const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
  const clarityId = process.env.NEXT_PUBLIC_CLARITY_PROJECT_ID;
  return {
    gaId: gaId && /^G-[A-Z0-9]+$/.test(gaId) ? gaId : undefined,
    clarityId: clarityId && /^[a-z0-9]+$/.test(clarityId) ? clarityId : undefined,
  };
}
