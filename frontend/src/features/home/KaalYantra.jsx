import { useEffect, useState } from "react";
import { useTilt } from "../../shared/depth.js";
import { formatDay, formatTime } from "../../shared/utils/dates.js";
import { PRAHARS, angleOf, arcPath, hoursOf, pointAt, praharIndex } from "./prahar.js";

const R = 125;
const GAP = 0.09; // hours left open between two prahars

/** One sheet of the instrument, floating `z` pixels above the plate. */
const Sheet = ({ z, children }) => (
  <svg viewBox="-160 -160 320 320" className="absolute inset-0 size-full overflow-visible" style={{ transform: `translateZ(${z}px)` }} aria-hidden="true">{children}</svg>
);

const Petals = ({ count, turn = 0 }) => Array.from({ length: count }, (_, i) => (
  <path key={i} d="M0 -114 C25 -98 22 -82 0 -66 C-22 -82 -25 -98 0 -114Z" transform={`rotate(${i * (360 / count) + turn})`}
    fill="url(#petal)" stroke="var(--accent)" strokeOpacity="0.5" strokeWidth="0.8" />
));

/** A bright bead that circles the rim once a minute, so the dial is visibly running. */
const SecondsBead = () => {
  // Counts on past 60 so the bead never swings backwards.
  const [seconds, setSeconds] = useState(() => new Date().getSeconds());
  useEffect(() => {
    const start = Math.floor(Date.now() / 60_000) * 60;
    const tick = () => setSeconds(Math.floor(Date.now() / 1000) - start);
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  return (
    <g className="seconds" style={{ transform: `rotate(${seconds * 6}deg)` }}>
      <circle cy="-147" r="13" fill="url(#spark)" />
      <circle cy="-147" r="5" fill="#fffaf0" stroke="#5c3806" strokeWidth="1.5" />
    </g>
  );
};

/** Live 24-hour dial: eight prahars, the sun or moon at this moment, and today's pujas as lamps. */
const KaalYantra = ({ todayEvents }) => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10_000);
    return () => clearInterval(timer);
  }, []);

  const hours = now.getHours() + now.getMinutes() / 60;
  const current = praharIndex(hours);
  const isDay = hours >= 6 && hours < 18;
  const body = pointAt(hours, R);
  const clock = `${now.getHours() % 12 || 12}:${String(now.getMinutes()).padStart(2, "0")}`;
  const spoken = todayEvents.map((e) => `${e.title} ${formatTime(e.time)}`).join(", ");

  return (
    <div className="recede">
      <div ref={useTilt()} role="img" className="scene mx-auto aspect-square w-full max-w-[20.5rem]"
        aria-label={`${PRAHARS[current]} प्रहर, ${clock}. ${spoken ? `आजचे कार्यक्रम: ${spoken}` : "आज कार्यक्रम नाही"}`}>
        <div className="solid relative size-full">
          <div className="bezel absolute inset-[1.25%]" />
          <div className="plate absolute inset-[6.5%]" />

          <Sheet z={1}>
            <defs>
              <radialGradient id="halo">
                <stop offset="0" stopColor="var(--gold)" stopOpacity="0.6" />
                <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="spark"><stop offset="0.2" stopColor="#fff" stopOpacity="0.85" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
              <radialGradient id="petal" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="116">
                <stop offset="0.55" stopColor="var(--plate-low)" />
                <stop offset="1" stopColor="var(--petal)" />
              </radialGradient>
              <radialGradient id="sun" cx="0.35" cy="0.3" r="0.75">
                <stop offset="0" stopColor="#fff6dc" /><stop offset="0.4" stopColor="#f9c04f" /><stop offset="1" stopColor="#a85d0c" />
              </radialGradient>
              <radialGradient id="moon" cx="0.35" cy="0.3" r="0.8">
                <stop offset="0" stopColor="#ffffff" /><stop offset="0.5" stopColor="#d9dcf0" /><stop offset="1" stopColor="#6d75a8" />
              </radialGradient>
            </defs>
            {Array.from({ length: 24 }, (_, i) => (
              <line key={i} y1="-141.5" y2={i % 6 === 0 ? -153 : -147} transform={`rotate(${angleOf(i)})`} stroke="#3a2404" strokeWidth={i % 6 === 0 ? 2.6 : 1.4} strokeLinecap="round" />
            ))}
            <circle r={R} fill="none" stroke="var(--groove)" strokeWidth="13" />
          </Sheet>

          <Sheet z={5}><SecondsBead /></Sheet>
          <Sheet z={6}>
            {PRAHARS.map((name, i) => (
              <path key={name} d={arcPath(6 + i * 3 + GAP, 9 + i * 3 - GAP, R)} fill="none"
                stroke={i === current ? "var(--gold)" : "var(--edge)"} strokeOpacity={i === current ? 1 : i < 4 ? 0.6 : 0.32}
                strokeWidth={i === current ? 7 : 4} className={i === current ? "lit" : undefined} />
            ))}
          </Sheet>
          <Sheet z={14}><g className="cast"><Petals count={16} /></g></Sheet>
          <Sheet z={26}><g className="cast" transform="scale(0.86)"><Petals count={16} turn={11.25} /></g></Sheet>

          <Sheet z={38}>
            {todayEvents.map((e) => {
              const p = pointAt(hoursOf(e.time), R);
              return (
                <g key={e.id} transform={`translate(${p.x} ${p.y})`}>
                  <circle r="18" fill="url(#halo)" className="animate-flame" />
                  <circle r="9.5" cy="3" fill="#000" fillOpacity="0.3" />
                  <circle r="9.5" fill="var(--page)" stroke="var(--gold)" strokeWidth="1.8" />
                  <path d="M0 -6 C4 -1 4.5 1 4 3 A4 4 0 0 1 -4 3 C-4.5 1 -4 -1 0 -6Z" fill="var(--gold)" />
                </g>
              );
            })}
            <g transform={`translate(${body.x} ${body.y})`}>
              <circle r="32" fill="url(#halo)" />
              <ellipse cx="2" cy="7" rx="13" ry="12" fill="#000" fillOpacity="0.35" />
              <circle r="13" fill={isDay ? "url(#sun)" : "url(#moon)"} />
              {!isDay && <path d="M4 -12.4 A13 13 0 0 1 4 12.4 A15 15 0 0 0 4 -12.4Z" fill="#1a2048" fillOpacity="0.75" />}
            </g>
          </Sheet>

          <div className="dome absolute inset-[27%] grid place-content-center text-center" style={{ transform: "translateZ(40px)" }}>
            <p className="title text-lg leading-normal">{PRAHARS[current]}</p>
            <p className="font-display text-[2.6rem] leading-none font-medium tabular-nums">{clock}</p>
            <p className="mt-1.5 text-xs whitespace-nowrap text-ash">{formatDay(now)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KaalYantra;
