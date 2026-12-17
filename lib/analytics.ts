import type { AnalyticsConfig } from "@/config/analytics";
import { packageIds, roomIds, type Occupancy, type PackageId, type RoomId } from "@/config/rates";
import type { Locale } from "@/config/site";

export type AnalyticsEvent =
  | "whatsapp_click" | "phone_click" | "directions_click" | "room_selected" | "room_gallery_open"
  | "package_selected" | "quote_calculated" | "booking_click" | "review_click" | "language_change";

const sourceSections = ["navigation", "hero", "rooms", "packages", "quote", "location", "corporate", "reviews", "contact", "footer"] as const;
export type SourceSection = (typeof sourceSections)[number];
export type AnalyticsParameters = {
  language: Locale;
  source_section: SourceSection;
  room_id?: RoomId;
  package_id?: PackageId;
  guest_count?: Occupancy;
  nights?: number;
  estimated_value?: number;
  currency?: "COP";
};

type ConsentState = "granted" | "denied";
type Clarity = ((...args: unknown[]) => void) & { q?: IArguments[] };
type AnalyticsWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
  clarity?: Clarity;
};

const denied = { analytics_storage: "denied", ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" } as const;
const sectionHashes = new Set(["", "#inicio", "#contenido", "#habitaciones", "#comparador", "#paquetes", "#cotizador", "#servicios", "#ubicacion", "#empresas", "#preguntas", "#resenas", "#contacto"]);
const publicPaths = new Set(["/", "/es", "/en", "/es/privacidad", "/en/privacidad"]);
let activeGaId: string | undefined;
let clarityStarted = false;
let lastPage: string | undefined;
let revoked = false;

function sanitizePage() {
  if (typeof window === "undefined") return;
  const { origin, pathname, search, hash } = window.location;
  // Never initialize a vendor on arbitrary query strings, fragments or routes.
  if ((pathname !== "/es" && pathname !== "/en") || search || !sectionHashes.has(hash)) return;
  let referrerOrigin = "";
  if (document.referrer) {
    try {
      const referrer = new URL(document.referrer);
      if (referrer.search || referrer.hash || referrer.username || referrer.password) return;
      if (referrer.origin !== origin ? referrer.pathname !== "/" : !publicPaths.has(referrer.pathname)) return;
      if (referrer.protocol === "https:" || referrer.protocol === "http:") referrerOrigin = referrer.origin;
    } catch { return; }
  }
  return { page_location: `${origin}${pathname}`, page_referrer: referrerOrigin };
}

function appendAsyncScript(id: string, src: string) {
  const script = document.createElement("script");
  script.id = id;
  script.async = true;
  script.referrerPolicy = "no-referrer";
  script.src = src;
  document.head.append(script);
}

function clarityConsent(win: AnalyticsWindow, state: ConsentState) {
  win.clarity?.("consentv2", { ad_Storage: "denied", analytics_Storage: state });
}

// Called only by the post-consent runtime. Queue consent/config before loading either library.
export function startAnalytics({ gaId, clarityId }: AnalyticsConfig, locale: Locale) {
  const page = sanitizePage();
  if (!page || revoked) return;
  const win = window as AnalyticsWindow;
  if (gaId && !activeGaId) {
    activeGaId = gaId;
    Reflect.set(win, `ga-disable-${gaId}`, false);
    const layer = (win.dataLayer ??= []);
    // Keep the Arguments-shaped queue entry used by the official Google tag.
    // eslint-disable-next-line prefer-rest-params
    win.gtag ??= function () { layer.push(arguments); };
    win.gtag("consent", "default", denied);
    win.gtag("consent", "update", { ...denied, analytics_storage: "granted" });
    win.gtag("js", new Date());
    win.gtag("config", gaId, {
      ...page, send_page_view: false, allow_google_signals: false, allow_ad_personalization_signals: false,
      cookie_domain: window.location.hostname,
    });
    appendAsyncScript("hzd-ga4", `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`);
  }
  if (clarityId && !clarityStarted) {
    clarityStarted = true;
    if (!win.clarity) {
      // Preserve the official Clarity bootstrap queue shape as well.
      // eslint-disable-next-line prefer-rest-params
      const enqueue: Clarity = function () { (enqueue.q ??= []).push(arguments); };
      win.clarity = enqueue;
    }
    clarityConsent(win, "granted");
    appendAsyncScript("hzd-clarity", `https://www.clarity.ms/tag/${encodeURIComponent(clarityId)}`);
  }
  if (activeGaId && lastPage !== page.page_location) {
    lastPage = page.page_location;
    win.gtag?.("set", page);
    win.gtag?.("event", "page_view", { ...page, language: locale, send_to: activeGaId });
  }
}

export function canTrackAnalytics() {
  return Boolean(activeGaId && !revoked && sanitizePage());
}

export function trackAnalytics(event: AnalyticsEvent, params: AnalyticsParameters) {
  const page = sanitizePage();
  if (!page || !activeGaId || revoked || !sourceSections.includes(params.source_section) ||
    (params.language !== "es" && params.language !== "en")) return false;
  const win = window as AnalyticsWindow;
  // Explicit allowlist. Never forward an href, form payload, message or a date.
  const payload: Record<string, string | number> = {
    ...page, send_to: activeGaId, source_section: params.source_section, language: params.language,
  };
  if (params.room_id && roomIds.includes(params.room_id)) payload.room_id = params.room_id;
  if (params.package_id && packageIds.includes(params.package_id)) payload.package_id = params.package_id;
  if (params.guest_count === 1 || params.guest_count === 2) payload.guest_count = params.guest_count;
  if (params.nights !== undefined && Number.isSafeInteger(params.nights) && params.nights > 0) payload.nights = params.nights;
  if (params.estimated_value !== undefined && Number.isSafeInteger(params.estimated_value) && params.estimated_value > 0) {
    payload.estimated_value = params.estimated_value;
    if (params.currency === "COP") payload.currency = params.currency;
  }
  try {
    win.gtag?.("event", event, payload);
    return true;
  } catch { return false; }
}

// Deny synchronously, then let the caller reload to tear down already loaded SDKs.
export function stopAnalytics() {
  const installed = Boolean(activeGaId || clarityStarted);
  if (!installed) return false;
  revoked = true;
  const win = window as AnalyticsWindow;
  if (activeGaId) {
    Reflect.set(win, `ga-disable-${activeGaId}`, true);
    try { win.gtag?.("consent", "update", denied); } catch { /* Reload still tears down the tag. */ }
  }
  if (clarityStarted) {
    try { clarityConsent(win, "denied"); } catch { /* Reload still tears down the tag. */ }
  }
  try {
    for (const entry of document.cookie.split(";")) {
      const key = entry.split("=")[0].trim();
      if (/^(?:_ga(?:_[A-Z0-9]+)?|_clck|_clsk)$/i.test(key)) {
        document.cookie = `${key}=; Max-Age=0; Path=/`;
        document.cookie = `${key}=; Max-Age=0; Path=/; Domain=${window.location.hostname}`;
      }
    }
  } catch { /* Cookies may be blocked by the browser. */ }
  return true;
}
