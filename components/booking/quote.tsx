"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check } from "lucide-react";
import { packageIds, rates, roomIds, type Occupancy, type PackageId, type RoomId } from "@/config/rates";
import type { Locale } from "@/config/site";
import { booking } from "@/dictionaries/booking";
import { canTrackAnalytics, trackAnalytics } from "@/lib/analytics";
import { bookingMessage, calculateQuote, formatCOP, nightlyRate, queenUpgrade, type BookingInput } from "@/lib/booking";
import { useRoomSelection } from "./room-selection";
import { WhatsAppLink } from "../analytics/actions";

type Field = Exclude<keyof BookingInput, "pet">;
const fields: Field[] = ["arrival", "departure", "occupancy", "room", "packageId"];

export function Quote({ locale }: { locale: Locale }) {
  const copy = booking[locale];
  const [arrival, setArrival] = useState("");
  const [departure, setDeparture] = useState("");
  const [occupancy, setOccupancy] = useState<Occupancy>(1);
  const { room, setRoom } = useRoomSelection();
  const [packageId, setPackage] = useState<PackageId>("road");
  const [pet, setPet] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({});

  const result = calculateQuote({ arrival, departure, occupancy, room, packageId, pet });
  const quote = result.ok ? result.quote : null;
  const money = (amount: number) => formatCOP(amount, locale);
  const breakfastExtra = nightlyRate(room, occupancy, "breakfast") - nightlyRate(room, occupancy, "road");
  const queenExtra = quote && room !== "queen" ? queenUpgrade(room, occupancy, quote.nights) : null;
  const lastTracked = useRef<string | undefined>(undefined);
  const nights = quote?.nights;
  const total = quote?.total;

  useEffect(() => {
    if (nights === undefined || total === undefined || !canTrackAnalytics()) return;
    const signature = `${room}:${packageId}:${occupancy}:${nights}:${total}`;
    if (signature === lastTracked.current) return;
    const timer = window.setTimeout(() => {
      if (trackAnalytics("quote_calculated", {
        language: locale, source_section: "quote", room_id: room, package_id: packageId,
        guest_count: occupancy, nights, estimated_value: total, currency: "COP",
      })) lastTracked.current = signature;
    }, 500);
    return () => window.clearTimeout(timer);
  }, [locale, room, packageId, occupancy, nights, total]);

  function chooseRoom(id: RoomId) {
    if (id === room) return;
    setRoom(id);
    trackAnalytics("room_selected", { language: locale, source_section: "quote", room_id: id, guest_count: occupancy });
  }

  function choosePackage(id: PackageId) {
    if (id === packageId) return;
    setPackage(id);
    trackAnalytics("package_selected", { language: locale, source_section: "quote", package_id: id, room_id: room, guest_count: occupancy });
  }

  function visibleError(field: Field) {
    if (result.ok || (!submitted && !touched[field])) return;
    return result.errors[field];
  }

  function inputA11y(field: Field, hintId?: string) {
    const error = visibleError(field);
    return {
      id: `quote-${field}`,
      name: field,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": [error && `quote-${field}-error`, hintId].filter(Boolean).join(" ") || undefined,
    };
  }

  function errorText(field: Field) {
    const error = visibleError(field);
    return error ? <span className="booking-error" id={`quote-${field}-error`}>{copy.errors[error]}</span> : null;
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
    if (result.ok) return;
    const field = fields.find((key) => result.errors[key]);
    const control = field ? event.currentTarget.elements.namedItem(field) : null;
    if (control instanceof HTMLElement) control.focus();
  }

  function applyUpgrade(field: "room" | "packageId") {
    if (field === "room") chooseRoom("queen");
    else choosePackage("breakfast");
    document.getElementById(`quote-${field}`)?.focus();
  }

  return (
    <section className="section booking-quote" id="cotizador" tabIndex={-1} aria-labelledby="quote-title" data-clarity-mask="true">
      <div className="shell">
        <header className="booking-heading">
          <p className="eyebrow">{copy.quoteEyebrow}</p>
          <h2 className="section-title" id="quote-title">{copy.quoteTitle}</h2>
          <p>{copy.quoteIntro}</p>
        </header>
        <p className="quote-room-selection" role="status">
          <Check size={16} aria-hidden="true" /> <span>{copy.selectedRoom}: <strong>{rates.rooms[room].name[locale]}</strong></span>
        </p>
        <div className="booking-quote-grid">
          <form className="booking-panel booking-form" onSubmit={submit} noValidate data-clarity-mask="true">
            <div className="booking-date-grid">
              <div className="booking-field">
                <label htmlFor="quote-arrival">{copy.arrival}</label>
                <input {...inputA11y("arrival")} type="date" value={arrival} required
                  onChange={(event) => setArrival(event.target.value)}
                  onBlur={() => setTouched((state) => ({ ...state, arrival: true }))} />
                {errorText("arrival")}
              </div>
              <div className="booking-field">
                <label htmlFor="quote-departure">{copy.departure}</label>
                <input {...inputA11y("departure")} type="date" value={departure} required
                  onChange={(event) => setDeparture(event.target.value)}
                  onBlur={() => setTouched((state) => ({ ...state, departure: true }))} />
                {errorText("departure")}
              </div>
            </div>
            <div className="booking-date-grid">
              <div className="booking-field">
                <label htmlFor="quote-occupancy">{copy.occupancy}</label>
                <select {...inputA11y("occupancy")} value={occupancy}
                  onChange={(event) => setOccupancy(event.target.value === "2" ? 2 : 1)}>
                  <option value={1}>{copy.guests(1)}</option>
                  <option value={2}>{copy.guests(2)}</option>
                </select>
                {errorText("occupancy")}
              </div>
              <div className="booking-field">
                <label htmlFor="quote-room">{copy.room}</label>
                <select {...inputA11y("room")} value={room}
                  onChange={(event) => chooseRoom(event.target.value as RoomId)}>
                  {roomIds.map((id) => <option key={id} value={id}>{rates.rooms[id].name[locale]}</option>)}
                </select>
                {errorText("room")}
              </div>
            </div>
            <div className="booking-field">
              <label htmlFor="quote-packageId">{copy.package}</label>
              <select {...inputA11y("packageId", "quote-package-details")} className="quote-package-select" value={packageId}
                onChange={(event) => choosePackage(event.target.value as PackageId)}>
                {packageIds.map((id) => {
                  const plan = rates.packages[id];
                  const summary = plan.meals.map((meal) => rates.meals[meal].name[locale].toLocaleLowerCase(locale)).join(" + ") || copy.roomOnly;
                  return <option key={id} value={id}>{plan.name[locale]} — {summary}</option>;
                })}
              </select>
              <p className="quote-package-details" id="quote-package-details" aria-live="polite">{copy.packageDetails[packageId]}</p>
              {errorText("packageId")}
            </div>
            <div className="booking-pet">
              <label>
                <input type="checkbox" checked={pet} onChange={(event) => setPet(event.target.checked)}
                  aria-describedby={pet ? "quote-pet-note" : undefined} />
                {copy.pet}
              </label>
              {pet && <p id="quote-pet-note" className="booking-fine">{copy.petNote}</p>}
            </div>
            {!quote && <button className="button button-outline booking-cta" type="submit">{copy.seeEstimate}</button>}
          </form>

          <aside className="booking-panel booking-summary" aria-labelledby="quote-summary-title">
            <h3 id="quote-summary-title">{copy.estimate}</h3>
            <div aria-live="polite" aria-atomic="true">
              {quote ? (
                <>
                  <p className="booking-total">{money(quote.total)} <span>COP</span></p>
                  <p className="booking-summary-meta">{copy.nights(quote.nights)} · {copy.guests(quote.occupancy)} · {money(quote.nightly)} {copy.perNight}</p>
                </>
              ) : <>
                <p className="booking-summary-meta">{copy.nightlyEstimate}: {money(nightlyRate(room, occupancy, packageId))} COP</p>
                <p className="booking-summary-meta">{copy.emptyEstimate}</p>
              </>}
            </div>
            {quote && (
              <dl className="booking-breakdown">
                <div><dt>{copy.roomSubtotal}</dt><dd>{money(quote.roomSubtotal)}</dd></div>
                {quote.mealSubtotal > 0 && <div><dt>{copy.mealSubtotal}</dt><dd>{money(quote.mealSubtotal)}</dd></div>}
              </dl>
            )}
            {quote && (packageId === "road" || queenExtra) && (
              <div className="booking-upsells">
                {packageId === "road" && (
                  <div className="booking-upsell">
                    <strong>{copy.breakfastTip(money(rates.meals.breakfast.price))}</strong>
                    <span>+{money(breakfastExtra)} {copy.perNight} · +{money(breakfastExtra * quote.nights)} {copy.forStay}</span>
                    <button type="button" className="booking-text-button" onClick={() => applyUpgrade("packageId")}>{copy.breakfastAction}</button>
                  </div>
                )}
                {queenExtra && (
                  <div className="booking-upsell">
                    <strong>{copy.queenTip}</strong>
                    <span>+{money(queenExtra.nightly)} {copy.perNight} · +{money(queenExtra.total)} {copy.forStay}</span>
                    <button type="button" className="booking-text-button" onClick={() => applyUpgrade("room")}>{copy.queenAction}</button>
                  </div>
                )}
              </div>
            )}
            {quote && (
              <WhatsAppLink className="button button-primary booking-cta" message={bookingMessage(quote, locale)} telemetry={{
                language: locale, source_section: "quote", room_id: room, package_id: packageId,
                guest_count: occupancy, nights: quote.nights, estimated_value: quote.total, currency: "COP",
              }}>{copy.askAvailability}</WhatsAppLink>
            )}
            <p className="booking-fine">{copy.estimateNote}</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
