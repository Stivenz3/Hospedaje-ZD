import { ArrowDown, ArrowRight, Check } from "lucide-react";
import { roomOrder, roomPhotos } from "@/config/editorial";
import { rates, type RoomId } from "@/config/rates";
import type { Locale } from "@/config/site";
import { content } from "@/dictionaries/site";
import { formatCOP } from "@/lib/booking";
import { AnalyticsLink } from "./analytics/actions";
import { RoomPhotoCard } from "./room-photos";
import { SectionHeader } from "./ui";

export function Rooms({ locale }: { locale: Locale }) {
  const t = content[locale];
  return <section className="section rooms-section" id="habitaciones" tabIndex={-1} aria-labelledby="rooms-title">
    <div className="shell">
      <div className="rooms-header">
        <SectionHeader label={t.rooms.label} title={t.rooms.title} body={t.rooms.body} id="rooms-title" />
        <a className="text-link" href="#comparador">{t.compare.title}<ArrowDown size={17} aria-hidden="true" /></a>
      </div>
      <div className="room-grid">
        {roomOrder.map((id) => {
          const room = t.rooms[id];
          const rate = rates.rooms[id];
          return <RoomPhotoCard key={id} room={id} name={rate.name[locale]} locale={locale} items={roomPhotos[id]}
              sizes={id === "queen" ? "(max-width: 730px) 94vw, (max-width: 1350px) 49vw, 680px" : "(max-width: 620px) 94vw, (max-width: 1350px) 46vw, 640px"}>
              <p className="room-badge">{room.badge}</p>
              <h3>{rate.name[locale]}</h3>
              <p className="room-tagline">{room.tagline}</p>
              <p className="prose-text">{room.body}</p>
              <ul className="room-features">{room.features.map((feature) => <li key={feature}><Check size={14} aria-hidden="true" />{feature}</li>)}</ul>
              <dl className="room-prices">
                {([1, 2] as const).map((n) => <div key={n}><dt>{n === 1 ? t.ui.one : t.ui.two}</dt><dd>{formatCOP(rate.nightly[n], locale)} <small>COP</small></dd></div>)}
              </dl>
              <p className="price-night">{t.ui.night}</p>
          </RoomPhotoCard>;
        })}
      </div>
      <AnalyticsLink event="booking_click" locale={locale} source="rooms" className="text-link rooms-quote" href="#cotizador">{t.ui.quote}<ArrowRight size={17} aria-hidden="true" /></AnalyticsLink>
    </div>
  </section>;
}

export function Comparison({ locale }: { locale: Locale }) {
  const t = content[locale];
  function values(room: RoomId) {
    return [...t.compare[room], t.ui.yes, t.ui.two,
      `${formatCOP(rates.rooms[room].nightly[1], locale)} COP`,
      `${formatCOP(rates.rooms[room].nightly[2], locale)} COP`];
  }
  const comparisons = roomOrder.map((id) => ({ id, values: values(id) }));
  return <section className="section comparison" id="comparador" aria-labelledby="compare-title">
    <div className="shell">
      <SectionHeader label={t.compare.label} title={t.compare.title} id="compare-title" />
      <table className="compare-table" aria-labelledby="compare-title">
        <thead><tr><td />{roomOrder.map((id) => <th key={id} scope="col">{rates.rooms[id].name[locale]}</th>)}</tr></thead>
        <tbody>{t.compare.labels.map((label, index) => <tr key={label}><th scope="row">{label}</th>{comparisons.map(({ id, values }) => <td key={id}>{values[index]}</td>)}</tr>)}</tbody>
      </table>
      <div className="compare-mobile">{comparisons.map(({ id, values }) => <details key={id} open={id === "queen" || undefined}>
        <summary>{rates.rooms[id].name[locale]}<ArrowDown size={16} aria-hidden="true" /></summary>
        <dl>{t.compare.labels.map((label, j) => <div key={label}><dt>{label}</dt><dd>{values[j]}</dd></div>)}</dl>
      </details>)}</div>
    </div>
  </section>;
}
