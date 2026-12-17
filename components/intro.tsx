import { ArrowDown, ArrowRight, Bath, BedDouble, CarFront, Clock3, MapPin, PawPrint, Utensils, Wifi } from "lucide-react";
import { photos } from "@/config/photos";
import type { Locale } from "@/config/site";
import { content } from "@/dictionaries/site";
import { AnalyticsLink } from "./analytics/actions";
import { PhotoImage, SectionHeader } from "./ui";

const benefitIcons = [Clock3, BedDouble, Bath, Wifi, CarFront, Utensils, PawPrint, MapPin];
const heroIcons = [Clock3, CarFront, Wifi, Utensils];

export function Hero({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <>
    <section className="hero" id="inicio" tabIndex={-1} aria-labelledby="hero-title">
      <div className="shell hero-grid">
        <div className="hero-copy">
          <p className="eyebrow">{t.hero.label}</p>
          <h1 id="hero-title">{t.hero.title}<br /><em>{t.hero.accent}</em></h1>
          <p className="hero-intro">{t.hero.intro}</p>
          <div className="button-row sm:items-center">
            <AnalyticsLink event="booking_click" locale={locale} source="hero" className="button button-primary" href="#cotizador">{t.ui.quote}<ArrowRight size={16} aria-hidden="true" /></AnalyticsLink>
            <a className="button button-outline" href="#habitaciones">{t.ui.explore}<ArrowDown size={16} aria-hidden="true" /></a>
          </div>
          <ul className="hero-facts">{t.hero.facts.map((fact, index) => {
            const Icon = heroIcons[index];
            return <li key={fact}><Icon size={17} aria-hidden="true" />{fact}</li>;
          })}</ul>
        </div>
        <figure className="hero-figure">
          <div className="hero-photo media">
            <PhotoImage photo={photos.sign} locale={locale} sizes="(max-width: 847px) 91vw, (max-width: 1550px) 50vw, 780px" position="42% 50%" preload />
          </div>
          <figcaption><span><MapPin size={15} aria-hidden="true" />{t.hero.trail}</span><span>{t.hero.caption}</span></figcaption>
        </figure>
      </div>
    </section>
    <div className="benefits">
      <ul className="shell benefit-list">{t.benefits.map((benefit, index) => {
        const Icon = benefitIcons[index];
        return <li key={benefit}><Icon size={21} strokeWidth={1.6} aria-hidden="true" /><span>{benefit}</span></li>;
      })}</ul>
    </div>
  </>;
}

export function About({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section className="section about" aria-labelledby="about-title">
    <div className="shell editorial">
      <figure className="about-photos">
        <div className="media about-main"><PhotoImage photo={photos.hallway1} locale={locale} sizes="(max-width: 720px) 65vw, 440px" position="50% 56%" /></div>
        <div className="media about-small"><PhotoImage photo={photos.entrance} locale={locale} sizes="(max-width: 720px) 32vw, 220px" position="50% 56%" /></div>
        <figcaption>{t.about.caption}</figcaption>
      </figure>
      <div>
        <SectionHeader label={t.about.label} title={t.about.title} body={t.about.body} id="about-title" />
        <p className="prose-text">{t.about.extra}</p>
        <a className="text-link" href="#ubicacion">{t.nav[4]}<ArrowRight size={17} aria-hidden="true" /></a>
      </div>
    </div>
  </section>;
}
