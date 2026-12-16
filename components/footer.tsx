import { site, type Locale } from "@/config/site";
import { anchors, content } from "@/dictionaries/site";
import { Brand, Language } from "./ui";

export function Footer({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <footer className="footer">
    <div className="shell">
      <div className="footer-grid">
        <div><Brand /><p>{t.footer.body}</p><Language locale={locale} /></div>
        <nav aria-label={t.ui.footerNav}><h2>{t.footer.visit}</h2>
          <ul>
            {anchors.map((anchor, i) => <li key={anchor}><a href={`#${anchor}`}>{t.nav[i]}</a></li>)}
            <li><a href="#resenas">{t.reviews.label}</a></li>
          </ul>
        </nav>
        <div><h2>{t.footer.contact}</h2><address><a href={site.telephone}>{site.phone}</a><p>{t.contact.address}</p></address></div>
      </div>
      <div className="footer-bottom">
        <p>© {new Date().getFullYear()} {site.name}. {t.footer.rights}</p><p>{t.footer.services}</p>
        {site.commercial.rnt && <p>RNT: {site.commercial.rnt}</p>}
      </div>
    </div>
  </footer>;
}
