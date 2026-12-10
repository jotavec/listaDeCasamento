import Image from "next/image";
import ceremonyMap from "@/public/mapa-cerimonia.webp";

const venue = "Igreja Batista Nacional Filadélfia";
const venueQuery = encodeURIComponent(`${venue}, Rua Inhanduí, Goiânia`);
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${venueQuery}&query_place_id=ChIJ72l2Ud7xXpMRTLCxsArdiko`;

export function DetailsSection() {
  return (
    <section className="details" id="detalhes" data-reveal>
      <p className="section-kicker">Reserve esta data</p>
      <h2>O grande dia</h2>
      <div className="detail-grid">
        <article>
          <span className="detail-icon" aria-hidden="true">♢</span>
          <h3>Nossa celebração</h3>
          <p className="detail-date">
            <time dateTime="2027-03-26T17:00:00-03:00">Sexta-feira, 26 de março de 2027, às 17h</time>
          </p>
          <p className="detail-venue">
            <strong>{venue}</strong>
            Rua Inhanduí, Qd. 15, Lt. 5/7<br />
            Jardim Califórnia, Goiânia – GO
          </p>
        </article>
        <figure className="detail-map">
          <a className="detail-map-link" href={mapsUrl} target="_blank" rel="noopener noreferrer">
            <span className="detail-map-preview">
              <Image src={ceremonyMap} alt="" loading="lazy" draggable={false} unoptimized />
              <span className="detail-map-pin" aria-hidden="true" />
            </span>
            <span className="detail-map-action">
              Abrir no Google Maps <span aria-hidden="true">↗</span>
            </span>
          </a>
          <figcaption className="detail-map-credit">
            <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">© OpenStreetMap</a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
