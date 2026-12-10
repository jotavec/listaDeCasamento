import type { Ref } from "react";
import { WeddingLink } from "./WeddingMotion";
import styles from "./RsvpPage.module.css";

const rules = [
  {
    title: "Não se atrase",
    description: "O espetáculo começa na hora marcada e a única pessoa autorizada a fazer suspense para entrar é a noiva.",
    icon: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5v4.75l3.25 2" /></>,
  },
  {
    title: "Convidado não convida",
    description: "O seu convite é individual e pensado especialmente para você. Por favor, respeite os nomes confirmados na lista.",
    icon: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="9" cy="10" r="1.5" /><path d="M6.5 15.5a2.5 2.5 0 0 1 5 0m2.5-5h3.5m-3.5 3h3.5" /></>,
  },
  {
    title: "Alerta de cor",
    description: "Branco e off-white têm dona exclusiva nesse dia! Se alguém esquecer a regra, os padrinhos já têm passe livre para resolver a situação com uma taça de vinho.",
    icon: <path d="m8.5 4-.75 3.5L10 11l-4.5 8.5h13L14 11l2.25-3.5L15.5 4m-5.5 7h4M8 7.5l4 2 4-2" />,
  },
  {
    title: "Modo silencioso ativado",
    description: 'Queremos ouvir o "sim" e a música, não o despertador ou as notificações de ninguém. Silencie o celular antes da cerimônia começar.',
    icon: <path d="M18 12v-2a6 6 0 0 0-9.5-4.9M6 9v3c0 2.5-1 3.5-2 4.5h12.5m-6.2 3a2 2 0 0 0 3.4 0M3.5 3.5l17 17" />,
  },
  {
    title: "Respeite o espaço dos fotógrafos",
    description: "Curta o momento com os olhos e o coração! Evite invadir o corredor com o celular na frente das câmeras profissionais.",
    icon: <><path d="M3.5 8.5h4l1.5-2.5h6l1.5 2.5h4a1 1 0 0 1 1 1v8.5a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1V9.5a1 1 0 0 1 1-1Z" /><circle cx="12" cy="13.5" r="3.2" /></>,
  },
  {
    title: "Divirta-se muito",
    description: "Sorria, abrace, brinde e faça parte dessa alegria com a gente do início ao fim!",
    icon: <path d="m10.5 3.5 1.6 4.9L17 10l-4.9 1.6-1.6 4.9-1.6-4.9L4 10l4.9-1.6Zm8 10V20m-3.25-3.25h6.5M18 3v5m-2.5-2.5h5" />,
  },
];

export function RsvpGuide({ headingRef }: { headingRef: Ref<HTMLHeadingElement> }) {
  return (
    <main className={styles.guideLayout} aria-labelledby="rsvp-heading">
      <header className={styles.guideHeader}>
        <p className={styles.guideStatus}><span aria-hidden="true">✓</span> Presença confirmada</p>
        <h1 id="rsvp-heading" ref={headingRef} tabIndex={-1}>Combinados para o nosso grande dia</h1>
        <p className={styles.guideIntro}>
          Estamos contando os segundos para celebrar esse sonho com vocês! Para que tudo saia exatamente como planejamos, preparamos um pequeno guia de etiqueta dos noivos:
        </p>
      </header>

      <ul className={styles.guideRules}>
        {rules.map(({ title, description, icon }) => (
          <li key={title} className={styles.guideRule}>
            <span className={styles.guideIcon} aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                {icon}
              </svg>
            </span>
            <div>
              <h2>{title}</h2>
              <p>{description}</p>
            </div>
          </li>
        ))}
      </ul>

      <footer className={styles.guideFooter}>
        <p className={styles.guideSignature}>Com carinho,<strong>Jéssica &amp; João</strong></p>
        <WeddingLink className={styles.primary} href="/casamento">
          Bora nessa! <span aria-hidden="true">→</span>
        </WeddingLink>
      </footer>
    </main>
  );
}
