"use client";

import { useEffect, useRef, useState } from "react";
import { formatPrice } from "@/lib/gifts/shared";
import { giftSections, type GiftStory } from "@/lib/gifts/stories";
import { GiftPayment } from "./GiftPayment";
import styles from "./GiftCatalog.module.css";

const icons: Record<string, string> = {
  cafe: "M3 8h13v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5Zm13 1h2a3 3 0 0 1 0 6h-2M2 22h18M7 5c-2-2 2-2 0-4m5 4c-2-2 2-2 0-4",
  jantar: "M5 2v7m3-7v7M2 2v7a3 3 0 0 0 6 0M5 12v10m13 0V2c-3 2-5 7-5 11h5",
  cantinho: "m2 11 10-8 10 8M5 10v11h14V10m-10 11v-7h6v7",
  rotina: "M3 5h18v15H3zM3 9h18m-5-2h2m-4 8a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  passeios: "M3 7h18v13H3zM8 7V4h8v3M7 8v11m10-11v11",
};

function StoryMedia({ gift }: { gift: GiftStory }) {
  const video = useRef<HTMLVideoElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const player = video.current;
    if (!player) return;
    player.src = `/presentes/v1/${gift.scene_key}.mp4`;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const pauseIfReduced = () => { if (motion.matches) player.pause(); };
    if (!motion.matches) void player.play().catch(() => {});
    motion.addEventListener("change", pauseIfReduced);
    return () => {
      motion.removeEventListener("change", pauseIfReduced);
      player.pause();
      player.removeAttribute("src");
      player.load();
    };
  }, [gift.scene_key]);
  return <div className={styles.media}>
    {failed ? <p>A animação não carregou. Você ainda pode escolher este presente.</p>
      : <video ref={video} controls muted loop playsInline
        preload="auto" onError={() => setFailed(true)} aria-label={gift.caption} />}
  </div>;
}

export function GiftCatalog({ gifts, unavailable = false }: { gifts: GiftStory[]; unavailable?: boolean }) {
  const [opened, setOpened] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  return <section className={`gifts ${styles.catalog}`} id="presentes" aria-labelledby="gifts-heading">
    <div className={styles.intro}>
      <p className="section-kicker light">Com carinho</p>
      <h2 id="gifts-heading">Lista de presentes</h2>
      <p>Escolha uma seção e espie a vida que estamos montando juntos. Cada cena é um presente que você pode dar.</p>
    </div>
    {unavailable || !gifts.length ? <p className={styles.empty}>{unavailable ? "Não conseguimos carregar a lista. Tente novamente em instantes." : "Estamos preparando nossa lista de presentes."}</p>
      : <div className={styles.sections}>{giftSections.map(({ key, label }) => {
        const items = gifts.filter(gift => gift.section_key === key);
        if (!items.length) return null;
        const active = opened === key;
        const current = Math.min(index, items.length - 1);
        const gift = items[current];
        return <section className={styles.chapter} key={key}>
          <h3><button id={`section-${key}`} className={styles.toggle} type="button" aria-expanded={active}
            aria-controls={`stories-${key}`} onClick={event => {
              const button = event.currentTarget;
              setOpened(active ? null : key); setIndex(0);
              if (!active) requestAnimationFrame(() => {
                if (button.getBoundingClientRect().top < 72) button.scrollIntoView({ block: "start" });
              });
            }}>
            <svg aria-hidden="true" viewBox="0 0 24 24"><path d={icons[key]} /></svg>
            <span className={styles.label}>{label}</span>
            <span className={styles.count}>{items.length} presentes</span>
            <span className={styles.sign} aria-hidden="true">{active ? "−" : "+"}</span>
          </button></h3>
          <div id={`stories-${key}`} hidden={!active} aria-labelledby={`section-${key}`}>
            {active && <div className={styles.viewer}>
              <StoryMedia key={gift.id} gift={gift} />
              <div className={styles.body}>
                <div aria-live="polite" aria-atomic="true">
                  <span className={styles.counter}>Presente {current + 1} de {items.length}</span>
                  <h4>{gift.title}</h4>
                  <p className={styles.caption}>{gift.caption}</p>
                  <p className={styles.price}>{formatPrice(gift.price_cents)}</p>
                </div>
                <GiftPayment key={gift.id} gift={gift} />
                {items.length > 1 && <nav className={styles.pager} aria-label={`Presentes em ${label}`}>
                  <button type="button" disabled={current === 0} onClick={() => setIndex(current - 1)}>← Anterior</button>
                  <button type="button" disabled={current === items.length - 1} onClick={() => setIndex(current + 1)}>Próximo →</button>
                </nav>}
              </div>
            </div>}
          </div>
        </section>;
      })}</div>}
  </section>;
}
