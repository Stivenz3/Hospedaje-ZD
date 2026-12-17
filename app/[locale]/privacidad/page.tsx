import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrivacyPreferences } from "@/components/privacy/consent";
import { isLocale, languageTags, site } from "@/config/site";
import { privacyPolicy, privacyUi } from "@/dictionaries/privacy";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return {
    title: `${privacyUi[locale].policy} | ${site.name}`,
    description: privacyPolicy[locale].description,
    robots: { index: false },
  };
}

export default async function PrivacyPage({ params }: Props) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = privacyPolicy[locale];
  const otherLocale = locale === "es" ? "en" : "es";
  return <main className="shell privacy-policy" id="contenido" tabIndex={-1}>
    <nav className="privacy-policy-nav" aria-label={privacyUi[locale].menu}>
      <Link className="text-link" href={`/${locale}`} prefetch={false}>{t.back}</Link>
      <Link className="text-link" href={`/${otherLocale}/privacidad`} prefetch={false}
        lang={languageTags[otherLocale]} hrefLang={languageTags[otherLocale]}>
        {otherLocale === "en" ? "English" : "Español"}
      </Link>
    </nav>
    <article>
      <header>
        <p className="eyebrow">{t.draft}</p>
        <h1 className="section-title">{privacyUi[locale].policy}</h1>
        <p className="section-intro">{t.intro}</p>
      </header>
      <section>
        <h2>{t.analytics}</h2>
        <p>{t.ga}</p>
        <p>{t.clarity}</p>
        <p>{t.cookies}</p>
      </section>
      <section>
        <h2>{t.choices}</h2>
        <p>{t.storage}</p>
        <p>{t.withdrawal}</p>
        <PrivacyPreferences locale={locale} />
      </section>
      <section>
        <h2>{t.external}</h2>
        <p>{t.actions}</p>
        <p>{t.map}</p>
      </section>
      <section>
        <h2>{t.policies}</h2>
        <ul>
          <li><a className="text-link" href={`https://policies.google.com/privacy?hl=${locale}`}>{t.google}</a></li>
          <li><a className="text-link" href={`https://privacy.microsoft.com/${locale === "es" ? "es-es" : "en-us"}/privacystatement`}>{t.microsoft}</a></li>
          <li><a className="text-link" href={`https://www.whatsapp.com/legal/privacy-policy?lang=${locale}`}>{t.whatsapp}</a></li>
        </ul>
      </section>
      <section>
        <h2>{t.review}</h2>
        <p>{t.pending}</p>
      </section>
    </article>
  </main>;
}
