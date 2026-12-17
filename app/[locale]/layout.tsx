import localFont from "next/font/local";
import { notFound } from "next/navigation";
import { PrivacyProvider } from "@/components/privacy/consent";
import { getAnalyticsConfig } from "@/config/analytics";
import { isLocale, languageTags, locales } from "@/config/site";
import "../globals.css";
import "@/components/booking/booking.css";
import "@/components/privacy/privacy.css";

const manrope = localFont({
  src: "../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  variable: "--manrope", weight: "200 800", display: "swap",
});
const cormorant = localFont({
  src: [
    { path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-normal.woff2", weight: "300 700", style: "normal" },
    { path: "../../node_modules/@fontsource-variable/cormorant-garamond/files/cormorant-garamond-latin-wght-italic.woff2", weight: "300 700", style: "italic" },
  ],
  variable: "--cormorant", display: "swap", adjustFontFallback: "Times New Roman",
});

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}
export const dynamicParams = false;

export default async function Layout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <html lang={languageTags[locale]} className={`${manrope.variable} ${cormorant.variable}`}>
    <body data-clarity-mask="true"><PrivacyProvider locale={locale} config={getAnalyticsConfig()}>{children}</PrivacyProvider></body>
  </html>;
}
