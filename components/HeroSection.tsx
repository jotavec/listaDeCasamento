import { getImageProps } from "next/image";

export function HeroSection() {
  const { props: desktop } = getImageProps({ src: "/heroDesktop.png", width: 1672, height: 941, alt: "", sizes: "100vw", loading: "eager", fetchPriority: "high" });
  const { props: mobile } = getImageProps({ src: "/heroMobile.png", width: 941, height: 1672, alt: "", sizes: "100vw", quality: 65 });
  return (
    <section className="hero" id="inicio">
      <picture className="hero-painting">
        <source media="(max-width: 960px)" srcSet={mobile.srcSet} sizes="100vw" />
        {/* Art direction uses the optimized sources produced by Next Image. */}
        <img {...desktop} className="hero-art" alt="" />
      </picture>
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-light" aria-hidden="true" />
      <div className="hero-content">
        <p className="eyebrow">Nosso para sempre começa aqui</p>
        <h1>
          <span className="hero-name"><span>Jéssica</span></span>
          <span className="nameSeparator">&amp;</span>
          <span className="hero-name"><span>João Vítor</span></span>
        </h1>
        <div className="gold-line" aria-hidden="true" />
      </div>
      <div className="hero-bottom">
        <div className="hero-date">
          <time className="date" dateTime="2027-03-26">26 · 03 · 2027</time>
          <p className="place">Goiânia · Goiás</p>
        </div>
        <a className="scroll" href="#historia" aria-label="Continuar para nossa história">
          <span className="hero-chevron" aria-hidden="true" />
        </a>
      </div>
    </section>
  );
}
