import Link from "next/link";
import { site, type Locale } from "@/config/site";
import { privacyUi } from "@/dictionaries/privacy";
import { anchors, content } from "@/dictionaries/site";
import { AnalyticsLink } from "./analytics/actions";
import { PrivacyPreferences } from "./privacy/consent";
import { Brand, Language } from "./ui";

export function Footer({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <footer className="footer">
    <div className="shell">
      <div className="footer-grid">
        <div><Brand /><p>{t.footer.body}</p><Language locale={locale} source="footer" /></div>
        <nav aria-label={t.ui.footerNav}><h2>{t.footer.visit}</h2>
          <ul>
            {anchors.map((anchor, i) => <li key={anchor}><a href={`#${anchor}`}>{t.nav[i]}</a></li>)}
            <li><a href="#resenas">{t.reviews.label}</a></li>
          </ul>
        </nav>
        <div><h2>{t.footer.contact}</h2><address>
          <AnalyticsLink event="phone_click" source="footer" locale={locale} href={site.telephone}>{site.phone}</AnalyticsLink>
          <p>{t.contact.address}</p>
        </address></div>
      </div>
      <nav className="footer-privacy" aria-label={privacyUi[locale].menu}>
        <Link href={`/${locale}/privacidad`} prefetch={false}>{privacyUi[locale].policy}</Link>
        <PrivacyPreferences locale={locale} />
      </nav>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {site.name}. {t.footer.rights}</p><p>{t.footer.services}</p>
        {site.commercial.rnt && <p>RNT: {site.commercial.rnt}</p>}
      </div>
    </div>
  </footer>;
}
