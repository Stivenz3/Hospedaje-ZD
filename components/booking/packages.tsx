"use client";

import { useState } from "react";
import { mealIds, packageIds, rates, roomIds, type Occupancy, type PackageId } from "@/config/rates";
import type { Locale } from "@/config/site";
import { booking } from "@/dictionaries/booking";
import { trackAnalytics } from "@/lib/analytics";
import { formatCOP, nightlyRate } from "@/lib/booking";

export function Packages({ locale }: { locale: Locale }) {
  const copy = booking[locale];
  const [occupancy, setOccupancy] = useState<Occupancy>(1);
  const [selection, setSelection] = useState<PackageId>("breakfast");
  const money = (amount: number) => formatCOP(amount, locale);
  const plan = rates.packages[selection];

  return (
    <section className="section booking-packages" id="paquetes" tabIndex={-1} aria-labelledby="packages-title">
      <div className="shell">
        <div className="booking-packages-header">
          <header className="booking-heading">
            <p className="eyebrow">{copy.packagesEyebrow}</p>
            <h2 className="section-title" id="packages-title">{copy.packagesTitle}</h2>
            <p>{copy.packagesIntro}</p>
          </header>
          <div className="booking-field booking-occupancy">
            <label htmlFor="packages-occupancy">{copy.occupancy}</label>
            <select id="packages-occupancy" value={occupancy}
              onChange={(event) => setOccupancy(event.target.value === "2" ? 2 : 1)}>
              <option value={1}>{copy.guests(1)}</option>
              <option value={2}>{copy.guests(2)}</option>
            </select>
          </div>
        </div>
        <div className="package-browser">
          <div className="package-options" role="group" aria-label={copy.packageChoice}>
            {packageIds.map((id, i) => <button type="button" key={id} aria-pressed={id === selection} onClick={() => {
              if (id === selection) return;
              setSelection(id);
              trackAnalytics("package_selected", { language: locale, source_section: "packages", package_id: id, guest_count: occupancy });
            }}>
              <span aria-hidden="true">0{i + 1}</span>{rates.packages[id].name[locale]}
            </button>)}
          </div>
          <article className="booking-panel package-result" aria-live="polite">
            <div>
              {selection === "breakfast" && <p className="booking-badge">{copy.recommended}</p>}
              <h3>{plan.name[locale]}</h3>
              <p className="booking-rate-meals">{copy.packageDetails[selection]}</p>
            </div>
            <dl className="booking-breakdown">
              {roomIds.map((room) => (
                <div key={room}>
                  <dt>{rates.rooms[room].name[locale]}</dt>
                  <dd>{money(nightlyRate(room, occupancy, selection))} <small>COP</small></dd>
                </div>
              ))}
            </dl>
          </article>
        </div>
        <p className="booking-fine booking-rate-note">{copy.estimateNote}</p>
        <article className="booking-panel booking-meals">
          <h3>{copy.mealsTitle}</h3>
          <dl className="booking-breakdown">
            {mealIds.map((id) => (
              <div key={id}>
                <dt>{rates.meals[id].name[locale]}</dt>
                <dd>{money(rates.meals[id].price)}</dd>
              </div>
            ))}
          </dl>
          <p className="booking-fine">{copy.mealsNote}</p>
        </article>
        <a className="text-link" href="#empresas">{rates.corporate.name[locale]}</a>
      </div>
    </section>
  );
}
