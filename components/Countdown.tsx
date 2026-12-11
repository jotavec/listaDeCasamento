"use client";

import { useEffect, useRef, useState } from "react";

const WEDDING_DATE = new Date("2027-03-26T17:00:00-03:00");
const TIME_LABELS = {
  days: "Dias",
  hours: "Horas",
  minutes: "Minutos",
  seconds: "Segundos",
} as const;

type TimeRemaining = Record<keyof typeof TIME_LABELS, number>;
type Reading = { current: TimeRemaining; previous: TimeRemaining };

const EMPTY_TIME: TimeRemaining = {
  days: 0,
  hours: 0,
  minutes: 0,
  seconds: 0,
};

function getTimeRemaining(): TimeRemaining {
  const difference = Math.max(0, WEDDING_DATE.getTime() - Date.now());

  return {
    days: Math.floor(difference / 86_400_000),
    hours: Math.floor((difference / 3_600_000) % 24),
    minutes: Math.floor((difference / 60_000) % 60),
    seconds: Math.floor((difference / 1_000) % 60),
  };
}

function CountdownValue({ value, previous }: { value: number; previous: number }) {
  const digits = String(value).padStart(2, "0");
  const previousDigits = String(previous).padStart(digits.length, "0").slice(-digits.length);

  return (
    <strong className="time-value">
      <span className="time-readable">{digits}</span>
      <span className="time-digits" aria-hidden="true">
        {Array.from(digits, (digit, position) => {
          const oldDigit = previousDigits[position];
          return (
            <span className="time-digit" key={position}>
              <span className="time-reel" key={digit} data-rolling={digit !== oldDigit}>
                {digit !== oldDigit && <span className="time-digit-out">{oldDigit}</span>}
                <span className="time-digit-in">{digit}</span>
              </span>
            </span>
          );
        })}
      </span>
    </strong>
  );
}

export function Countdown() {
  const [reading, setReading] = useState<Reading>({ current: EMPTY_TIME, previous: EMPTY_TIME });
  const [running, setRunning] = useState(false);
  const countdown = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = countdown.current;
    if (!element) return;
    function updateCountdown(animate: boolean) {
      const current = getTimeRemaining();
      setReading(reading => ({ current, previous: animate ? reading.current : current }));
    }
    let timer: number | undefined;
    let visible = !window.IntersectionObserver;

    function syncTimer() {
      if (visible && !document.hidden) {
        if (timer !== undefined) return;
        updateCountdown(false);
        setRunning(true);
        timer = window.setInterval(() => updateCountdown(true), 1_000);
      } else if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
        setRunning(false);
      }
    }

    updateCountdown(false);
    const observer = window.IntersectionObserver ? new IntersectionObserver(([entry]) => {
      if (entry.intersectionRatio >= .55) visible = true;
      if (!entry.isIntersecting) visible = false;
      syncTimer();
    }, { threshold: [0, .55] }) : null;
    observer?.observe(element);
    document.addEventListener("visibilitychange", syncTimer);
    syncTimer();

    return () => {
      observer?.disconnect();
      document.removeEventListener("visibilitychange", syncTimer);
      window.clearInterval(timer);
    };
  }, []);

  return (
    <div className="countdown" ref={countdown} data-running={running} aria-label="Contagem regressiva para o casamento">
      {(Object.keys(TIME_LABELS) as (keyof TimeRemaining)[]).map(unit => (
        <div className="time-card" key={unit}>
          <CountdownValue value={reading.current[unit]} previous={reading.previous[unit]} />
          <span className="time-label">{TIME_LABELS[unit]}</span>
        </div>
      ))}
    </div>
  );
}
