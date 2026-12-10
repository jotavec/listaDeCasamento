const venue = "Igreja Batista Nacional Filadélfia";
const venueQuery = encodeURIComponent(`${venue}, Rua Inhanduí, Goiânia`);
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${venueQuery}&query_place_id=ChIJ72l2Ud7xXpMRTLCxsArdiko`;
const mapsEmbedUrl = "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3821.854617565313!2d-49.20707970000001!3d-16.684157!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x935ef1de517669ef%3A0x4a8add0ab0b1b04c!2sIgreja%20Batista%20Nacional%20Filad%C3%A9lfia!5e0!3m2!1spt-BR!2sbr!4v1796933039823!5m2!1spt-BR!2sbr";

export function DetailsSection() {
  return (
    <section className="details" id="detalhes" aria-labelledby="details-title" data-reveal>
      <div className="detail-grid">
        <div className="detail-copy">
          <p className="section-kicker">Reserve esta data</p>
          <h2 id="details-title">O grande dia</h2>
          <div className="detail-information">
            <time className="detail-date" dateTime="2027-03-26T17:00:00-03:00">
              <span className="detail-day">26</span>
              <span className="detail-date-copy">
                <span>Sexta-feira</span>
                <strong>Março de 2027</strong>
              </span>
              <span className="detail-hour">17h</span>
            </time>
            <div className="detail-venue">
              <span className="detail-location-icon" aria-hidden="true">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" focusable="false">
                  <path d="M19 10c0 5-7 10-7 10s-7-5-7-10a7 7 0 1 1 14 0Z" />
                  <circle cx="12" cy="10" r="2.3" />
                </svg>
              </span>
              <div>
                <h3>{venue}</h3>
                <p>Rua Inhanduí, Qd. 15, Lt. 5/7<br />Jardim Califórnia, Goiânia – GO</p>
              </div>
            </div>
          </div>
        </div>
        <div className="detail-map">
          <iframe
            src={mapsEmbedUrl}
            title={`Google Maps da ${venue}`}
            loading="lazy"
            referrerPolicy="strict-origin-when-cross-origin"
            tabIndex={-1}
            inert
          />
          <a className="detail-map-link" href={mapsUrl} target="_blank" rel="noopener noreferrer">
            Abrir no Google Maps <span aria-hidden="true">↗</span>
          </a>
        </div>
      </div>
    </section>
  );
}
