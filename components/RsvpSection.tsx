import { WeddingLink } from "./WeddingMotion";
import { Monogram } from "@/components/Monogram";

export function RsvpSection() {
  return (
      <section className="rsvp" id="presenca">
        <p className="section-kicker" data-reveal="caption">
          Esperamos você
        </p>

        <h2 data-reveal="title">Confirme sua presença</h2>

        <p className="rsvp-copy" data-reveal="caption">
          Estamos preparando cada detalhe com muito
          amor. Sua confirmação nos ajuda a preparar
          tudo para este dia tão especial.
        </p>

        <div data-reveal="unfold">
          <WeddingLink className="rsvp-link" href="/casamento/presenca">
            Confirmar presença
          </WeddingLink>
        </div>

        <div className="final-monogram" data-reveal="seal">
          <Monogram width={210} tone="color" />
        </div>

        <p className="final-date" data-reveal="caption">
          26 · 03 · 2027
        </p>
      </section>
  );
}
