"use client";

import { useEffect, useRef, useState } from "react";

export function CeremonyMap({ embedUrl, venue }: { embedUrl: string; venue: string }) {
  const preview = useRef<HTMLDivElement>(null);
  const [nearby, setNearby] = useState(false);

  useEffect(() => {
    if (!preview.current) return;
    if (!window.IntersectionObserver) {
      const timer = window.setTimeout(() => setNearby(true));
      return () => window.clearTimeout(timer);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setNearby(true);
      observer.disconnect();
    }, { rootMargin: "240px 0px" });
    observer.observe(preview.current);
    return () => observer.disconnect();
  }, []);

  const frame = (
    <iframe
      src={embedUrl}
      title={`Google Maps da ${venue}`}
      loading="lazy"
      referrerPolicy="strict-origin-when-cross-origin"
      tabIndex={-1}
      inert
    />
  );

  return (
    <div className="detail-map-preview" ref={preview}>
      {nearby && frame}
      <noscript>{frame}</noscript>
    </div>
  );
}
