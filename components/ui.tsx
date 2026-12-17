import Image from "next/image";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { branding, type Photo } from "@/config/photos";
import { site, type Locale } from "@/config/site";
import { content } from "@/dictionaries/site";
import { LanguageLink, WhatsAppLink } from "./analytics/actions";

export function Brand() {
  return <a className="brand" href="#inicio" aria-label={site.name}>
    <span className="brand-mark"><Image src={branding.src} width={branding.width} height={branding.height} sizes="48px" alt="" /></span>
    <span className="brand-wordmark">Hospedaje <b>ZD</b></span>
  </a>;
}

export function Language({ locale, source = "navigation" }: { locale: Locale; source?: "navigation" | "footer" }) {
  return <div className="languages" role="group" aria-label={content[locale].ui.language}>
    <LanguageLink locale={locale} target="es" source={source} lang="es-CO" hrefLang="es-CO" aria-label="ES — Español" aria-current={locale === "es" ? "page" : undefined}>ES</LanguageLink>
    <span aria-hidden="true">/</span>
    <LanguageLink locale={locale} target="en" source={source} lang="en" hrefLang="en" aria-label="EN — English" aria-current={locale === "en" ? "page" : undefined}>EN</LanguageLink>
  </div>;
}

export function WhatsApp({ message, children, variant = "primary", locale, source }: {
  message: string; children: React.ReactNode; variant?: "primary" | "outline" | "light"; locale: Locale; source: "contact" | "corporate";
}) {
  return <WhatsAppLink className={`button button-${variant}`} message={message} telemetry={{ language: locale, source_section: source }}>
    <MessageCircle size={17} aria-hidden="true" />{children}<ArrowUpRight className="button-arrow" size={15} aria-hidden="true" />
  </WhatsAppLink>;
}

export function PhotoImage({ photo, locale, sizes, preload = false, position }: { photo: Photo; locale: Locale; sizes: string; preload?: boolean; position?: string }) {
  return <Image src={photo.src} alt={photo.alt[locale]} width={photo.width} height={photo.height} sizes={sizes}
    preload={preload} fetchPriority={preload ? "high" : undefined}
    quality={preload ? 85 : 75} style={{ objectPosition: position ?? ("position" in photo ? photo.position : undefined) }} />;
}

export function SectionHeader({ label, title, body, id }: { label: string; title: string; body?: string; id?: string }) {
  return <header className="section-heading">
    <p className="eyebrow">{label}</p>
    <h2 className="section-title" id={id}>{title}</h2>
    {body && <p className="section-intro">{body}</p>}
  </header>;
}
