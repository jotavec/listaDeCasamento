"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { formatPrice } from "@/lib/gifts/shared";
import { giftSections, type GiftStory } from "@/lib/gifts/stories";
import { GiftPayment } from "./GiftPayment";
import styles from "./GiftCatalog.module.css";

function StoryMedia({ gift }: { gift: GiftStory }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    player.src = `/presentes/v1/${gift.scene_key}.mp4`;
    if (!motion.matches) void player.play().catch(() => {});
    const pauseIfReduced = () => { if (motion.matches) player.pause(); };
    motion.addEventListener("change", pauseIfReduced);
    return () => {
      motion.removeEventListener("change", pauseIfReduced);
      player.pause();
      player.removeAttribute("src");
      player.load();
    };
  }, [gift.scene_key]);

  if (failed) return <p>A animação não carregou. Você ainda pode escolher este presente.</p>;
  return <>
    <video ref={video} muted loop playsInline preload="auto" aria-label={gift.caption}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
    <button type="button" className={styles.play}
      aria-label={playing ? "Pausar animação" : "Reproduzir animação"}
      onClick={() => {
        const player = video.current;
        if (!player) return;
        if (player.paused) void player.play().catch(() => {});
        else player.pause();
      }}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path d={playing ? "M7 5h3v14H7zm7 0h3v14h-3z" : "M7 4v16l13-8z"} />
      </svg>
    </button>
  </>;
}

type Slide = { gift: GiftStory; section: string };
type Drag = { id: number; x: number; y: number; horizontal: boolean };

function GiftCarousel({ slides }: { slides: Slide[] }) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [inView, setInView] = useState(false);
  const deck = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const current = Math.min(index, slides.length - 1);
  const { gift, section } = slides[current];
  const canMove = slides.length > 1;

  useEffect(() => {
    if (!deck.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(deck.current);
    return () => observer.disconnect();
  }, []);

  function move(step: number) {
    if (!canMove) return;
    setDirection(step);
    setIndex(i => (Math.min(i, slides.length - 1) + step + slides.length) % slides.length);
  }

  function resetDrag(card: HTMLElement) {
    drag.current = null;
    card.style.removeProperty("--drag-x");
    card.removeAttribute("data-dragging");
  }

  function startDrag(event: PointerEvent<HTMLElement>) {
    const target = event.target as Element;
    if (!canMove || !event.isPrimary || event.button !== 0 || !event.currentTarget.contains(target)
      || target.closest("button, a, input, select, textarea")) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, horizontal: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function followDrag(event: PointerEvent<HTMLElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!start.horizontal) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      if (Math.abs(dy) >= Math.abs(dx)) { resetDrag(event.currentTarget); return; }
      start.horizontal = true;
      event.currentTarget.setAttribute("data-dragging", "");
    }
    event.currentTarget.style.setProperty("--drag-x", `${Math.max(-72, Math.min(72, dx * 0.42))}px`);
  }

  function finishDrag(event: PointerEvent<HTMLElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    resetDrag(event.currentTarget);
    if (Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy) * 1.15) move(dx < 0 ? 1 : -1);
  }

  return <div ref={deck} className={styles.deck} role="group" aria-roledescription="carrossel"
    aria-label="Presentes de casamento" tabIndex={canMove ? 0 : undefined}
    onKeyDown={event => {
      if (event.altKey || event.ctrlKey || event.metaKey || !event.currentTarget.contains(event.target as Node)) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault(); move(event.key === "ArrowLeft" ? -1 : 1);
      }
    }}>
    <div className={styles.stack} data-multiple={canMove}>
      <article className={styles.card} onPointerDown={startDrag} onPointerMove={followDrag}
        onPointerUp={finishDrag} onPointerCancel={e => resetDrag(e.currentTarget)}
        onLostPointerCapture={e => { if (drag.current?.id === e.pointerId) resetDrag(e.currentTarget); }}>
        <div className={styles.slide} key={gift.id} data-direction={direction}>
          <div className={styles.media}>{inView && <StoryMedia gift={gift} />}</div>
          <div className={styles.body}>
            <div className={styles.meta}><span>{section}</span><span>{current + 1} / {slides.length}</span></div>
            <h3>{gift.title}</h3>
            <p className={styles.caption}>{gift.caption}</p>
            <p className={styles.price}>{formatPrice(gift.price_cents)}</p>
            <GiftPayment gift={gift} />
          </div>
        </div>
      </article>
    </div>
    {canMove && <>
      <button className={styles.arrow} data-side="prev" type="button" aria-label="Presente anterior" onClick={() => move(-1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7" /></svg>
      </button>
      <button className={styles.arrow} data-side="next" type="button" aria-label="Próximo presente" onClick={() => move(1)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.5 5 7 7-7 7" /></svg>
      </button>
    </>}
    <span className={styles.sr} role="status" aria-atomic="true">Presente {current + 1} de {slides.length}. {gift.title}.</span>
  </div>;
}

export function GiftCatalog({ gifts, unavailable = false }: { gifts: GiftStory[]; unavailable?: boolean }) {
  const slides = giftSections.flatMap(section => gifts
    .filter(gift => gift.section_key === section.key)
    .map(gift => ({ gift, section: section.label })));
  return <section className={`gifts ${styles.catalog}`} id="presentes" aria-labelledby="gifts-heading">
    <header className={styles.intro}>
      <h2 id="gifts-heading">Lista de presentes</h2>
      {slides.length > 1 && <p>Arraste para o lado ou use as setas para ver os {slides.length} presentes.</p>}
    </header>
    {unavailable || !slides.length ? <p className={styles.empty}>{unavailable ? "Não conseguimos carregar a lista. Tente novamente em instantes." : "Estamos preparando nossa lista de presentes."}</p>
      : <GiftCarousel slides={slides} />}
  </section>;
}
