"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { createContext, useContext, useRef, useSyncExternalStore, type ReactNode } from "react";
import type { AnalyticsConfig } from "@/config/analytics";
import type { Locale } from "@/config/site";
import { privacyUi } from "@/dictionaries/privacy";
import { getPreference, getServerPreference, setPreference, subscribePreference } from "./preference";

const AnalyticsRuntime = dynamic(() => import("../analytics/runtime").then((module) => module.AnalyticsRuntime), { ssr: false });
const dialogId = "privacy-preferences";
const OpenPreferences = createContext<((trigger: HTMLButtonElement) => void) | null>(null);

export function PrivacyPreferences({ locale }: { locale: Locale }) {
  const open = useContext(OpenPreferences);
  return <button type="button" className="privacy-link" aria-haspopup="dialog" aria-controls={dialogId}
    onClick={(event) => open?.(event.currentTarget)}>
    {privacyUi[locale].preferences}
  </button>;
}

export function PrivacyProvider({ locale, config, children }: { locale: Locale; config: AnalyticsConfig; children: ReactNode }) {
  const t = privacyUi[locale];
  const preference = useSyncExternalStore(subscribePreference, getPreference, getServerPreference);
  const providersActive = Boolean(config.gaId || config.clarityId);
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const policyHref = `/${locale}/privacidad`;

  function open(trigger: HTMLButtonElement) {
    if (!dialog.current || dialog.current.open) return;
    opener.current = trigger;
    dialog.current.showModal();
    heading.current?.focus();
  }

  function choose(choice: "accepted" | "rejected", fromDialog: boolean) {
    setPreference(choice);
    if (fromDialog) dialog.current?.close();
    else document.querySelector<HTMLElement>("main[tabindex]")?.focus({ preventScroll: true });
  }

  const status = preference === "accepted" && providersActive ? t.accepted
    : preference === "rejected" ? t.rejected : t.notChosen;

  return <OpenPreferences.Provider value={open}>
    {children}
    {providersActive && preference === "unset" && (
      <section className="privacy-banner" aria-labelledby="privacy-banner-title">
        <h2 id="privacy-banner-title">{t.bannerTitle}</h2>
        <p>{t.summary} <Link className="privacy-link" href={policyHref} prefetch={false}>{t.policy}</Link></p>
        <div className="privacy-choices">
          <button className="button button-outline" type="button" onClick={() => choose("accepted", false)}>{t.accept}</button>
          <button className="button button-outline" type="button" onClick={() => choose("rejected", false)}>{t.reject}</button>
        </div>
      </section>
    )}
    <dialog ref={dialog} id={dialogId} className="privacy-dialog" aria-labelledby="privacy-dialog-title"
      aria-describedby="privacy-dialog-summary" onClose={() => {
        opener.current?.focus({ preventScroll: true });
        opener.current = null;
      }}>
      <h2 ref={heading} id="privacy-dialog-title" tabIndex={-1}>{t.preferences}</h2>
      <p id="privacy-dialog-summary">{t.summary}</p>
      <p className="privacy-status" role="status">{providersActive ? status : t.unavailable}</p>
      <div className="privacy-choices">
        {providersActive && <button className="button button-outline" type="button" onClick={() => choose("accepted", true)}>{t.accept}</button>}
        {(providersActive || preference === "accepted") &&
          <button className="button button-outline" type="button" onClick={() => choose("rejected", true)}>
            {preference === "accepted" ? t.withdraw : t.reject}
          </button>}
      </div>
      <button type="button" className="privacy-link privacy-close" onClick={() => dialog.current?.close()}>{t.close}</button>
    </dialog>
    {providersActive && preference === "accepted" && <AnalyticsRuntime locale={locale} config={config} />}
  </OpenPreferences.Provider>;
}
