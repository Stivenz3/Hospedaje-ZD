"use client";

import { useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Expand, Images, X } from "lucide-react";
import { LazyMotion, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { Photo } from "@/config/photos";
import type { RoomId } from "@/config/rates";
import type { Locale } from "@/config/site";
import { content } from "@/dictionaries/site";
import { trackAnalytics } from "@/lib/analytics";
import { useRoomSelection } from "./booking/room-selection";
import { PhotoImage } from "./ui";

function useLightbox(locale: Locale, items: readonly Photo[], id: string, label: string) {
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const reduce = useReducedMotion();
  const ui = content[locale].ui;
  const item = items[index];
  function move(step: number) { setIndex((i) => (i + step + items.length) % items.length); }
  function open(source: HTMLElement) {
    trigger.current = source;
    setIndex(0);
    setVisible(true);
    ref.current?.showModal();
  }
  const modal = <dialog ref={ref} id={id} className="lightbox" aria-label={label} onClose={() => {
    touchStart.current = null;
    setVisible(false);
    trigger.current?.focus();
  }} onClick={(event) => { if (event.currentTarget === event.target) ref.current?.close(); }}
    onKeyDown={(event) => {
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        move(event.key === "ArrowLeft" ? -1 : 1);
      }
    }}>
    <div className="lightbox-inner">
      <button type="button" className="icon-button lightbox-close" autoFocus onClick={() => ref.current?.close()} aria-label={ui.closePhoto}><X aria-hidden="true" /></button>
      {visible && item && <LazyMotion features={domAnimation}>
        <m.figure initial={reduce ? false : { opacity: 0.65 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : 0.22 }}
          key={item.id} onTouchStart={(event) => {
            const touch = event.touches[0];
            touchStart.current = event.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY } : null;
          }} onTouchCancel={() => { touchStart.current = null; }} onTouchEnd={(event) => {
            const start = touchStart.current;
            touchStart.current = null;
            const end = event.changedTouches[0];
            if (!start || !end) return;
            const dx = end.clientX - start.x;
            if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(end.clientY - start.y) * 1.5) move(dx < 0 ? 1 : -1);
          }}>
          <PhotoImage photo={item} locale={locale} sizes={`(max-width: 640px) 92vw, ${Math.min(item.width, 1050)}px`} />
        </m.figure>
      </LazyMotion>}
      <div className="lightbox-controls">
        <button type="button" className="icon-button" onClick={() => move(-1)} aria-label={ui.previous} disabled={items.length < 2}><ArrowLeft aria-hidden="true" /></button>
        <p aria-live="polite">{item?.alt[locale]} <span>{index + 1} / {items.length}</span></p>
        <button type="button" className="icon-button" onClick={() => move(1)} aria-label={ui.next} disabled={items.length < 2}><ArrowRight aria-hidden="true" /></button>
      </div>
    </div>
  </dialog>;
  return { open, modal };
}

export function RoomPhotoCard({ room, name, items, locale, sizes, children }: {
  room: RoomId; name: string; items: readonly Photo[]; locale: Locale; sizes: string; children: ReactNode;
}) {
  const { setRoom } = useRoomSelection();
  const copy = content[locale].rooms;
  const ui = content[locale].ui;
  const dialogId = `room-photos-${room}`;
  const { open, modal } = useLightbox(locale, items, dialogId, `${copy.viewPhotos}: ${name}`);
  const telemetry = { room_id: room, language: locale, source_section: "rooms" } as const;
  function openPhotos(source: HTMLElement) {
    open(source);
    trackAnalytics("room_gallery_open", telemetry);
  }
  function book() {
    setRoom(room);
    trackAnalytics("room_selected", telemetry);
    trackAnalytics("booking_click", telemetry);
    const quote = document.getElementById("cotizador");
    quote?.focus({ preventScroll: true });
    quote?.scrollIntoView({ block: "start" });
  }

  return <article className={`room ${room === "queen" ? "room-featured" : ""}`}>
    <div className="room-photos">
      <button type="button" className="room-photo media" aria-haspopup="dialog" aria-controls={dialogId}
        onClick={(event) => openPhotos(event.currentTarget)}>
        <PhotoImage photo={items[0]} locale={locale} sizes={sizes} position="50% 65%" />
        <span className="photo-chip"><Expand size={15} aria-hidden="true" />{ui.morePhotos}</span>
      </button>
    </div>
    <div className="room-copy">
      {children}
      <div className="room-actions">
        <button type="button" className="button button-primary" aria-label={`${copy.bookRoom}: ${name}`}
          aria-controls="cotizador" onClick={book}>
          {copy.bookRoom}<ArrowRight size={17} aria-hidden="true" />
        </button>
        <button type="button" className="button button-outline" aria-label={`${copy.viewPhotos}: ${name}`}
          aria-haspopup="dialog" aria-controls={dialogId} onClick={(event) => openPhotos(event.currentTarget)}>
          <Images size={17} aria-hidden="true" />{copy.viewPhotos}
        </button>
      </div>
    </div>
    {modal}
  </article>;
}
