"use client";

import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";
import { site, whatsapp, type Locale } from "@/config/site";
import { trackAnalytics, type AnalyticsParameters, type SourceSection } from "@/lib/analytics";

type LinkEvent = "phone_click" | "directions_click" | "review_click" | "booking_click";
type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement>;

export function AnalyticsLink({ event, source, locale, ...props }: LinkProps & {
  event: LinkEvent; source: SourceSection; locale: Locale;
}) {
  return <a {...props} onClick={(click) => {
    props.onClick?.(click);
    if (!click.defaultPrevented) trackAnalytics(event, { language: locale, source_section: source });
  }} />;
}

export function LanguageLink({ locale, target, source, ...props }: Omit<LinkProps, "href" | "target"> & {
  locale: Locale; target: Locale; source: "navigation" | "footer";
}) {
  return <Link {...props} href={`/${target}`} prefetch={false} onClick={() => {
    if (locale !== target) trackAnalytics("language_change", { language: target, source_section: source });
  }} />;
}

export function WhatsAppLink({ message, telemetry, children, className }: {
  message: string; telemetry: AnalyticsParameters; children: React.ReactNode; className: string;
}) {
  // The fallback link has no prefilled text. The private payload exists only
  // in the explicit navigation, not in an observable DOM href.
  return <a className={className} href={`https://wa.me/${site.whatsappDigits}`} target="_blank"
    rel="noopener noreferrer" data-clarity-mask="true" onClick={(event) => {
      event.preventDefault();
      trackAnalytics("whatsapp_click", telemetry);
      window.open(whatsapp(message), "_blank", "noopener,noreferrer");
    }}>{children}</a>;
}
