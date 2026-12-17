"use client";

import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import type { Locale } from "@/config/site";
import { anchors, content } from "@/dictionaries/site";
import { AnalyticsLink } from "./analytics/actions";
import { Brand, Language } from "./ui";

export function Navigation({ locale }: { locale: Locale }) {
  const t = content[locale];
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function close(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        toggle.current?.focus();
      }
    }
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [open]);

  function followAnchor(slug: string) {
    if (open) {
      setOpen(false);
      document.getElementById(slug)?.focus({ preventScroll: true });
    }
  }
  const links = anchors.map((slug, index) => <a key={slug} href={`#${slug}`} onClick={() => followAnchor(slug)}>{t.nav[index]}</a>);
  const quoteLink = <AnalyticsLink event="booking_click" locale={locale} source="navigation" className="button button-primary" href="#cotizador" onClick={() => followAnchor("cotizador")}>{t.ui.quote}</AnalyticsLink>;

  return <>
    <a className="skip-link" href="#contenido">{t.ui.skip}</a>
    <header className="site-header" onBlur={(event) => {
      if (open && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
    }}>
      <div className="shell nav-inner">
        <Brand />
        <nav className="nav-desktop" aria-label={t.ui.mainNav}>{links}</nav>
        <div className="nav-actions">
          <Language locale={locale} />
          <div className="nav-reserve">{quoteLink}</div>
          <button type="button" ref={toggle} className="icon-button menu-toggle" aria-expanded={open}
            aria-controls="mobile-menu" aria-label={open ? t.ui.close : t.ui.open} onClick={() => setOpen(!open)}>
            {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
          </button>
        </div>
      </div>
      <nav className="mobile-menu" id="mobile-menu" aria-label={t.ui.mainNav} hidden={!open}>
        <div className="shell">{links}{quoteLink}</div>
      </nav>
    </header>
  </>;
}
