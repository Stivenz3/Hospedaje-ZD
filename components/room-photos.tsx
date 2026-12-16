"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Expand, X } from "lucide-react";
import { LazyMotion, domAnimation, useReducedMotion } from "motion/react";
import * as m from "motion/react-m";
import type { Photo } from "@/config/photos";
import type { Locale } from "@/config/site";
import { content } from "@/dictionaries/site";
import { PhotoImage } from "./ui";

function useLightbox(locale: Locale, items: readonly Photo[]) {
  const ref = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLElement | null>(null);
  const [index, setIndex] = useState(0);
  const [visible, setVisible] = useState(false);
  const reduce = useReducedMotion();
  const ui = content[locale].ui;
  const item = items[index];
  function move(step: number) { setIndex((i) => (i + step + items.length) % items.length); }
  function open(at: number, source: HTMLElement) {
    trigger.current = source;
    setIndex(at);
    setVisible(true);
    ref.current?.showModal();
  }
  const modal = <dialog ref={ref} className="lightbox" aria-label={ui.photo} onClose={() => {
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
        <m.figure initial={reduce ? false : { opacity: 0.65 }} animate={{ opacity: 1 }} transition={{ duration: reduce ? 0 : 0.22 }} key={item.id}>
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

export function RoomPhotos({ items, locale, sizes }: { items: readonly Photo[]; locale: Locale; sizes: string }) {
  const { open, modal } = useLightbox(locale, items);
  const main = items[0];
  return <div className="room-photos">
    <button type="button" className="room-photo media" onClick={(event) => open(0, event.currentTarget)}>
      <PhotoImage photo={main} locale={locale} sizes={sizes} position="50% 65%" />
      <span className="photo-chip"><Expand size={15} aria-hidden="true" />{content[locale].ui.morePhotos}</span>
    </button>
    {modal}
  </div>;
}
