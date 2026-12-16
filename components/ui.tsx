import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MessageCircle } from "lucide-react";
import { branding, type Photo } from "@/config/photos";
import { site, whatsapp, type Locale } from "@/config/site";
import { content } from "@/dictionaries/site";

export function Brand() {
  return <a className="brand" href="#inicio" aria-label={site.name}>
    <span className="brand-mark"><Image src={branding.src} width={branding.width} height={branding.height} sizes="48px" alt="" /></span>
    <span className="brand-wordmark">Hospedaje <b>ZD</b></span>
  </a>;
}

export function Language({ locale }: { locale: Locale }) {
  return <div className="languages" role="group" aria-label={content[locale].ui.language}>
    <Link href="/es" prefetch={false} lang="es-CO" hrefLang="es-CO" aria-label="Español" aria-current={locale === "es" ? "page" : undefined}>ES</Link>
    <span aria-hidden="true">/</span>
    <Link href="/en" prefetch={false} lang="en" hrefLang="en" aria-label="English" aria-current={locale === "en" ? "page" : undefined}>EN</Link>
  </div>;
}

export function WhatsApp({ message, children, variant = "primary" }: { message: string; children: React.ReactNode; variant?: "primary" | "outline" | "light" }) {
  return <a className={`button button-${variant}`} href={whatsapp(message)} target="_blank" rel="noopener noreferrer">
    <MessageCircle size={17} aria-hidden="true" />{children}<ArrowUpRight className="button-arrow" size={15} aria-hidden="true" />
  </a>;
}

export function PhotoImage({ photo, locale, sizes, preload = false, position }: { photo: Photo; locale: Locale; sizes: string; preload?: boolean; position?: string }) {
  return <Image src={photo.src} alt={photo.alt[locale]} width={photo.width} height={photo.height} sizes={sizes}
    preload={preload} quality={preload ? 85 : 75} style={{ objectPosition: position ?? ("position" in photo ? photo.position : undefined) }} />;
}

export function SectionHeader({ label, title, body, id }: { label: string; title: string; body?: string; id?: string }) {
  return <header className="section-heading">
    <p className="eyebrow">{label}</p>
    <h2 className="section-title" id={id}>{title}</h2>
    {body && <p className="section-intro">{body}</p>}
  </header>;
}
