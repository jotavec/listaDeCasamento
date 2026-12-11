"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { getImageProps } from "next/image";
import { flushSync } from "react-dom";
import { formatPrice } from "@/lib/gifts/shared";
import { giftSections, singleShareCents, type GiftStory } from "@/lib/gifts/stories";
import { GiftPayment } from "./GiftPayment";
import styles from "./GiftCatalog.module.css";

function playStory(player: HTMLVideoElement, scene: string) {
  if (!player.hasAttribute("src")) player.src = `/presentes/v1/${scene}.mp4`;
  void player.play().catch(() => {});
}

function StoryMedia({ gift }: { gift: GiftStory }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [frameReady, setFrameReady] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = video.current;
    if (!player) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame: number | undefined;
    let paint = 0;
    const reveal = () => {
      if (typeof player.requestVideoFrameCallback === "function") {
        frame = player.requestVideoFrameCallback(() => setFrameReady(true));
      } else {
        paint = requestAnimationFrame(() => { paint = requestAnimationFrame(() => setFrameReady(true)); });
      }
    };
    player.addEventListener("playing", reveal, { once: true });
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!motion.matches && !connection?.saveData) playStory(player, gift.scene_key);
    const pauseIfReduced = () => { if (motion.matches) player.pause(); };
    motion.addEventListener("change", pauseIfReduced);
    return () => {
      player.removeEventListener("playing", reveal);
      if (frame !== undefined) player.cancelVideoFrameCallback(frame);
      cancelAnimationFrame(paint);
      motion.removeEventListener("change", pauseIfReduced);
      player.pause();
      player.removeAttribute("src");
      player.load();
    };
  }, [gift.scene_key]);

  if (failed) return null;
  return <>
    <video ref={video} data-frame-ready={frameReady} muted loop playsInline preload="none" poster={`/presentes/capas/${gift.scene_key}.webp`} aria-label={gift.caption}
      onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)} />
    <button type="button" className={styles.play}
      aria-label={playing ? "Pausar animação" : "Reproduzir animação"}
      onClick={() => {
        const player = video.current;
        if (!player) return;
        if (player.paused) playStory(player, gift.scene_key);
        else player.pause();
      }}>
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
        <path d={playing ? "M7 5h3v14H7zm7 0h3v14h-3z" : "M7 4v16l13-8z"} />
      </svg>
    </button>
  </>;
}

type Drag = { id: number; x: number; y: number; time: number; width: number; horizontal: boolean };

function InvitationBackdrop() {
  const { props: desktop } = getImageProps({ src: "/heroDesktop.png", alt: "", width: 1672, height: 941, sizes: "100vw" });
  const { props: mobile } = getImageProps({ src: "/heroMobile.png", alt: "", width: 941, height: 1672, sizes: "100vw", quality: 65 });
  return <div className={styles.backdrop} aria-hidden="true">
    <picture className={styles.canvas}>
      <source media="(max-width: 960px) and (orientation: portrait)" sizes="100vw" srcSet={mobile.srcSet} />
      <img {...desktop} className={styles.artwork} alt="" />
    </picture>
  </div>;
}

function cardPose(front: boolean, direction: number, progress: number) {
  const rest = 1 - progress;
  if (!front) return {
    transform: `translate3d(${direction * 15 * rest}%,${13 * rest}px,0) rotate(${direction * 2.6 * rest}deg) scale(${1 - .075 * rest})`,
  };
  // The last part of the throw clears the outer shadow, including on tall phone screens.
  const travel = progress + .24 * progress ** 3;
  return {
    transform: `translate3d(${-direction * 100 * travel}%,${-10 * Math.sin(Math.PI * progress)}px,0) rotate(${-direction * 7 * progress}deg) scale(${1 - .035 * progress})`,
  };
}

function GiftCarousel({ slides }: { slides: GiftStory[] }) {
  const [index, setIndex] = useState(0);
  const [neighbor, setNeighbor] = useState(0);
  const [inView, setInView] = useState(false);
  const deck = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const progress = useRef(0);
  const motions = useRef<Animation[]>([]);
  const queuedSteps = useRef(0);
  const current = Math.min(index, slides.length - 1);
  const gift = slides[current];
  const canMove = slides.length > 1;

  useEffect(() => {
    if (!deck.current) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(deck.current);
    return () => {
      observer.disconnect();
      for (const motion of motions.current) motion.cancel();
      motions.current = [];
    };
  }, []);

  useEffect(() => {
    if (!inView || slides.length < 2) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) return;
    // Only warm the two small stills. Video belongs exclusively to the selected gift.
    for (const step of [-1, 1]) {
      const preview = new Image();
      preview.fetchPriority = "low";
      preview.src = `/presentes/capas/${slides[(current + step + slides.length) % slides.length].scene_key}.webp`;
    }
  }, [current, inView, slides]);

  function pair(rail: HTMLElement, step: number) {
    if (!rail.querySelector(`[data-offset="${step}"]`)) flushSync(() => setNeighbor(step));
    return [rail.querySelector<HTMLElement>('[data-offset="0"]')!, rail.querySelector<HTMLElement>(`[data-offset="${step}"]`)!];
  }

  function move(step: number) {
    const rail = track.current;
    if (!canMove || !rail || drag.current) return;
    if (motions.current.length) { queuedSteps.current += step; return; }
    const direction = step || Math.sign(progress.current);
    if (!direction) {
      const front = rail.querySelector<HTMLElement>('[data-offset="0"]');
      front?.style.removeProperty("transform");
      setNeighbor(0);
      return;
    }

    const from = Math.max(0, progress.current * direction);
    const to = step === 0 ? 0 : 1;
    const cards = pair(rail, direction);
    function finish() {
      const finished = motions.current;
      motions.current = [];
      progress.current = 0;
      for (const card of cards) {
        card.style.removeProperty("transform");
      }
      flushSync(() => {
        if (step) setIndex(i => (Math.min(i, slides.length - 1) + step + slides.length) % slides.length);
        setNeighbor(0);
      });
      for (const motion of finished) motion.cancel();
      if (queuedSteps.current) {
        const next = Math.sign(queuedSteps.current);
        queuedSteps.current -= next;
        move(next);
      }
    }

    if (Math.abs(to - from) < .005 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { finish(); return; }
    const timing: KeyframeAnimationOptions = {
      duration: 180 + 340 * Math.abs(to - from),
      easing: from ? "cubic-bezier(.18,.7,.25,1)" : "cubic-bezier(.33,.05,.18,1)",
      fill: "both",
    };
    // Sample the same poses used by the finger, then let the compositor finish the handoff.
    const effects = cards.map((card, i) => card.animate(Array.from({ length: 15 }, (_, frame) =>
      cardPose(i === 0, direction, from + (to - from) * frame / 14)), timing));
    if (step && cards[0].offsetHeight !== cards[1].offsetHeight) {
      effects.push(rail.animate([{ height: `${cards[0].offsetHeight}px` }, { height: `${cards[1].offsetHeight}px` }], timing));
    }
    motions.current = effects;
    effects[0].onfinish = finish;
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
    const rail = track.current;
    if (!canMove || !rail || motions.current.length || !event.isPrimary || event.button !== 0 || !event.currentTarget.contains(target)
      || target.closest("button, a, input, select, textarea")) return;
    drag.current = { id: event.pointerId, x: event.clientX, y: event.clientY, time: event.timeStamp, width: rail.clientWidth, horizontal: false };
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
    const direction = -Math.sign(dx) || Math.sign(progress.current);
    if (!direction) return;
    const amount = Math.min(1, Math.abs(dx) / start.width);
    progress.current = direction * amount;
    pair(rail, direction).forEach((card, i) => {
      const pose = cardPose(i === 0, direction, amount);
      card.style.transform = pose.transform;
    });
  }

  function finishDrag(event: PointerEvent<HTMLElement>) {
    const start = drag.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    releaseDrag();
    const distance = Math.abs(dx);
    const speed = distance / Math.max(1, event.timeStamp - start.time);
    const commit = (distance >= 48 || (distance >= 24 && speed > .45)) && distance > Math.abs(dy) * 1.15;
    move(commit ? -Math.sign(dx) : 0);
  }

  return <div ref={deck} className={styles.deck} data-reveal="deck" role="group" aria-roledescription="carrossel"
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
            const item = slides[position];
            const shareCents = singleShareCents(item);
            const active = offset === 0;
            return <article key={item.id} className={styles.card} data-offset={offset}
              inert={!active} aria-hidden={active ? undefined : true}>
              <div className={styles.media}>
                {/* Keep this same image mounted as the incoming card becomes active. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/presentes/capas/${item.scene_key}.webp`} alt="" draggable={false} loading={active ? "lazy" : "eager"} />
                {active && inView && <StoryMedia gift={item} />}
              </div>
              <div className={styles.body}>
                <h3>{item.title}</h3>
                <p className={styles.caption}>{item.caption}</p>
                <dl className={styles.prices}>
                  <div>
                    <dt>{shareCents !== null ? "Valor integral" : "Valor do presente"}</dt>
                    <dd>{formatPrice(item.price_cents)}</dd>
                  </div>
                  {shareCents !== null && <div>
                    <dt>Ou uma parcela</dt>
                    <dd>{formatPrice(shareCents)}</dd>
                  </div>}
                </dl>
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
    <span className={styles.sr} role="status" aria-atomic="true">{gift.title}</span>
  </div>;
}

export function GiftCatalog({ gifts, unavailable = false, loading = false }: {
  gifts: GiftStory[];
  unavailable?: boolean;
  loading?: boolean;
}) {
  const slides = giftSections.flatMap(section => gifts
    .filter(gift => gift.section_key === section.key));
  return <section className={styles.catalog} id="presentes" aria-labelledby="gifts-heading" aria-busy={loading}>
    <InvitationBackdrop />
    <header className={styles.intro}>
      <div className={styles.introCopy}>
        <h2 id="gifts-heading" data-reveal="title">Lista de <em>presentes</em></h2>
        {(loading || slides.length > 1) && <p data-reveal="caption">Arraste para o lado ou use as setas para ver os presentes.</p>}
      </div>
    </header>
    {slides.length > 0 && !unavailable ? <GiftCarousel slides={slides} /> : <p className={styles.empty}>
      {loading ? "Carregando presentes…" : unavailable ? "Não conseguimos carregar a lista. Tente novamente em instantes." : "Estamos preparando nossa lista de presentes."}
    </p>}
  </section>;
}
