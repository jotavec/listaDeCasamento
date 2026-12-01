"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { flushSync } from "react-dom";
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
    <video ref={video} muted loop playsInline preload="auto" poster={`/presentes/capas/${gift.scene_key}.webp`} aria-label={gift.caption}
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
  const [neighbor, setNeighbor] = useState(0);
  const [inView, setInView] = useState(false);
  const deck = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const displacement = useRef(0);
  const animation = useRef<Animation | null>(null);
  const queuedSteps = useRef(0);
  const current = Math.min(index, slides.length - 1);
  const { gift } = slides[current];
  const canMove = slides.length > 1;

  useEffect(() => {
    if (!deck.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(deck.current);
    return () => {
      observer.disconnect();
      animation.current?.cancel();
      animation.current = null;
    };
  }, []);

  // Both cards ride the same track, so releasing a drag continues from the finger's position.
  function move(step: number) {
    const rail = track.current;
    if (!canMove || !rail || drag.current) return;
    if (animation.current) {
      queuedSteps.current += step;
      return;
    }
    const from = displacement.current;
    if (!step && !from) { setNeighbor(0); return; }

    function finish() {
      const finished = animation.current;
      animation.current = null;
      displacement.current = 0;
      rail!.style.removeProperty("transform");
      flushSync(() => {
        if (step) setIndex(i => (Math.min(i, slides.length - 1) + step + slides.length) % slides.length);
        setNeighbor(0);
      });
      finished?.cancel();
      if (queuedSteps.current) {
        const next = Math.sign(queuedSteps.current);
        queuedSteps.current -= next;
        move(next);
      }
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }
    if (step) flushSync(() => setNeighbor(step));
    const destination = rail.querySelector<HTMLElement>(`[data-offset="${step}"]`);
    if (!destination) { finish(); return; }
    const to = -destination.offsetLeft;
    const fraction = Math.min(1, Math.abs(to - from) / rail.clientWidth);
    const motion = rail.animate([
      { transform: `translate3d(${from}px,0,0)`, height: `${rail.offsetHeight}px` },
      { transform: `translate3d(${to}px,0,0)`, height: `${destination.offsetHeight}px` },
    ], { duration: 175 + fraction * 285, easing: "cubic-bezier(.25,.65,.24,1)", fill: "both" });
    animation.current = motion;
    motion.onfinish = finish;
  }

  function releaseDrag() {
    drag.current = null;
    if (track.current) delete track.current.dataset.dragging;
  }

  function cancelDrag(event: PointerEvent<HTMLElement>) {
    if (drag.current?.id !== event.pointerId) return;
    releaseDrag();
    move(0);
  }

  function startDrag(event: PointerEvent<HTMLElement>) {
    const target = event.target as Element;
    if (!canMove || animation.current || !event.isPrimary || event.button !== 0 || !event.currentTarget.contains(target)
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
      if (Math.abs(dy) >= Math.abs(dx)) { releaseDrag(); return; }
      start.horizontal = true;
      if (track.current) track.current.dataset.dragging = "";
    }
    const rail = track.current;
    if (!rail) return;
    displacement.current = Math.max(-rail.clientWidth, Math.min(rail.clientWidth, dx));
    setNeighbor(-Math.sign(dx));
    rail.style.transform = `translate3d(${displacement.current}px,0,0)`;
  }

  function finishDrag(event: PointerEvent<HTMLElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    releaseDrag();
    const commit = Math.abs(dx) >= 38 && Math.abs(dx) > Math.abs(dy) * 1.15;
    move(commit ? -Math.sign(dx) : 0);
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
      <div className={styles.window} onPointerDown={startDrag} onPointerMove={followDrag}
        onPointerUp={finishDrag} onPointerCancel={cancelDrag} onLostPointerCapture={cancelDrag}>
        <div ref={track} className={styles.track}>
          {(neighbor ? [0, neighbor] : [0]).map(offset => {
            const position = (current + offset + slides.length) % slides.length;
            const slide = slides[position];
            const item = slide.gift;
            const active = offset === 0;
            return <article key={item.id} className={styles.card} data-offset={offset}
              inert={!active} aria-hidden={active ? undefined : true}>
              <div className={styles.media}>{inView && (active ? <StoryMedia gift={item} /> :
                // This small still travels with the incoming card. Its video starts after the slide settles.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={`/presentes/capas/${item.scene_key}.webp`} alt="" draggable={false} />)}</div>
              <div className={styles.body}>
                <div className={styles.meta}><span>{slide.section}</span><span>{position + 1} / {slides.length}</span></div>
                <h3>{item.title}</h3>
                <p className={styles.caption}>{item.caption}</p>
                <p className={styles.price}>{formatPrice(item.price_cents)}</p>
                <GiftPayment gift={item} />
              </div>
            </article>;
          })}
        </div>
      </div>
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
