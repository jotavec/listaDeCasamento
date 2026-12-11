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
    <strong>
      <span className="time-readable">{digits}</span>
      <span className="time-digits" aria-hidden="true">
        {Array.from(digits, (digit, index) => {
          const previousDigit = previousDigits[index];
          const rolling = digit !== previousDigit;

          return (
            <span className="time-digit" data-rolling={rolling} key={index}>
              {rolling && <span className="time-digit-out" key={`old-${previousDigit}`}>{previousDigit}</span>}
              <span className="time-digit-in" key={digit}>{digit}</span>
            </span>
          );
        })}
      </span>
    </strong>
  );
}

export function Countdown() {
  const [reading, setReading] = useState<Reading>({ current: EMPTY_TIME, previous: EMPTY_TIME });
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
        timer = window.setInterval(() => updateCountdown(true), 1_000);
      } else if (timer !== undefined) {
        window.clearInterval(timer);
        timer = undefined;
      }
    }

    updateCountdown(false);
    const observer = window.IntersectionObserver ? new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncTimer();
    }) : null;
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
    <div className="countdown" ref={countdown} aria-label="Contagem regressiva para o casamento">
      {(Object.keys(TIME_LABELS) as (keyof TimeRemaining)[]).map(unit => (
        <div className="time-card" key={unit} data-reveal="number">
          <CountdownValue value={reading.current[unit]} previous={reading.previous[unit]} />
          <span>{TIME_LABELS[unit]}</span>
        </div>
      ))}
    </div>
  );
}
