import { ArrowDown, ArrowUpRight, Bath, CarFront, Check, Clock3, Coffee, DoorOpen, MapPin, Moon, PawPrint, Phone, Sun, Utensils, Wifi, Wind } from "lucide-react";
import { restaurantPhotos } from "@/config/editorial";
import { photos } from "@/config/photos";
import { site, type Locale } from "@/config/site";
import { content } from "@/dictionaries/site";
import { AnalyticsLink } from "./analytics/actions";
import { PhotoImage, SectionHeader, WhatsApp } from "./ui";

export function Restaurant({ locale }: { locale: Locale }) {
  const t = content[locale];
  const icons = [Coffee, Sun, Moon];
  return <section className="section restaurant" aria-labelledby="restaurant-title">
    <div className="shell restaurant-inner">
      <div>
        <SectionHeader label={t.restaurant.label} title={t.restaurant.title} body={t.restaurant.body} id="restaurant-title" />
        <a className="text-link" href="#paquetes">{t.nav[2]}<ArrowUpRight size={17} aria-hidden="true" /></a>
      </div>
      <div className="meal-panel">
        {restaurantPhotos[0] && <div className="media meal-photo"><PhotoImage photo={restaurantPhotos[0]} locale={locale} sizes="(max-width: 760px) 90vw, 540px" /></div>}
        <p className="eyebrow"><Utensils size={16} aria-hidden="true" /> Mi Llanerita</p>
        <ul>{t.restaurant.meals.map((meal, i) => {
          const Icon = icons[i];
          return <li key={meal}><Icon size={24} strokeWidth={1.5} aria-hidden="true" />{meal}</li>;
        })}</ul>
        <p>{t.restaurant.note}</p>
      </div>
    </div>
  </section>;
}

const serviceIcons = [Clock3, Wifi, Bath, PawPrint, Utensils, Wind, DoorOpen];

export function Services({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section className="section" id="servicios" tabIndex={-1} aria-labelledby="services-title">
    <div className="shell">
      <SectionHeader label={t.services.label} title={t.services.title} id="services-title" />
      <div className="services-grid">
        <article className="parking">
          <div className="media parking-photo"><PhotoImage photo={photos.location} locale={locale} sizes="(max-width: 760px) 95vw, 510px" position="50% 60%" /></div>
          <div><CarFront aria-hidden="true" size={28} strokeWidth={1.5} /><h3>{t.services.parking}</h3><p>{t.services.parkingBody}</p></div>
        </article>
        <ul className="service-list">{t.services.items.map(([title, body], i) => {
          const Icon = serviceIcons[i];
          return <li key={title}><Icon size={21} strokeWidth={1.7} aria-hidden="true" /><div><h3>{title}</h3><p>{body}</p></div></li>;
        })}</ul>
      </div>
    </div>
  </section>;
}

export function Location({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section className="section location" id="ubicacion" tabIndex={-1} aria-labelledby="location-title">
    <div className="shell editorial">
      <div>
        <SectionHeader label={t.location.label} title={t.location.title} body={t.location.body} id="location-title" />
        <ul className="location-list">{t.location.items.map((item) => <li key={item}><Check size={18} aria-hidden="true" />{item}</li>)}</ul>
        <AnalyticsLink event="directions_click" locale={locale} source="location" className="button button-outline" href={site.maps} target="_blank" rel="noopener noreferrer">
          <MapPin size={17} aria-hidden="true" />{t.ui.maps}<ArrowUpRight size={15} aria-hidden="true" />
        </AnalyticsLink>
      </div>
      <div className="location-map">
        <iframe title={t.mapTitle} src={site.mapsEmbed} width={600} height={450}
          allowFullScreen loading="lazy" referrerPolicy="strict-origin-when-cross-origin" />
      </div>
    </div>
  </section>;
}

export function Corporate({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section className="corporate" id="empresas" aria-labelledby="corporate-title">
    <div className="shell">
      <SectionHeader label={t.corporate.label} title={t.corporate.title} body={t.corporate.body} id="corporate-title" />
      <WhatsApp message={t.messages.corporate} locale={locale} source="corporate" variant="light">{t.corporate.cta}</WhatsApp>
    </div>
  </section>;
}

export function Faq({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section className="section" id="preguntas" aria-labelledby="faq-title">
    <div className="shell faq-grid">
      <SectionHeader label={t.faq.label} title={t.faq.title} id="faq-title" />
      <div className="faq-list">
        {t.faq.items.map(([question, answer]) => <details key={question}>
          <summary>{question}<ArrowDown size={18} aria-hidden="true" /></summary><p>{answer}</p>
        </details>)}
      </div>
    </div>
  </section>;
}

export function Reviews({ locale }: { locale: Locale }) {
  const t = content[locale].reviews;
  return <section className="reviews" id="resenas" aria-labelledby="reviews-title">
    <div className="shell reviews-grid">
      <SectionHeader label={t.label} title={t.title} body={t.body} id="reviews-title" />
      <AnalyticsLink event="review_click" locale={locale} source="reviews" className="button button-outline" href={site.googleReviewUrl} target="_blank" rel="noopener noreferrer">
        {t.cta}<ArrowUpRight size={15} aria-hidden="true" />
      </AnalyticsLink>
    </div>
  </section>;
}

export function Contact({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section className="contact section" id="contacto" aria-labelledby="contact-title">
    <div className="shell contact-grid">
      <div>
        <SectionHeader label={t.contact.label} title={t.contact.title} body={t.contact.body} id="contact-title" />
        <div className="button-row">
          <WhatsApp message={t.messages.general} locale={locale} source="contact" variant="light">{t.ui.whatsapp}</WhatsApp>
          <AnalyticsLink event="phone_click" locale={locale} source="contact" className="button button-outline" href={site.telephone}><Phone size={17} aria-hidden="true" />{t.ui.call}</AnalyticsLink>
        </div>
      </div>
      <address>
        <div>
          <p>{t.contact.calls}</p>
          <AnalyticsLink event="phone_click" locale={locale} source="contact" href={site.telephone} data-clarity-mask="true">{site.phone}</AnalyticsLink>
        </div>
        <div>
          <p>{t.contact.messaging}</p>
          <span className="whatsapp-number">{site.whatsappPhone}</span>
        </div>
        <p><MapPin size={20} aria-hidden="true" />{t.contact.address}</p>
        <p><Clock3 size={20} aria-hidden="true" />{t.contact.hours}</p>
      </address>
    </div>
  </section>;
}
