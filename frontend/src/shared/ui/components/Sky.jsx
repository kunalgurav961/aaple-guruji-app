import { useTilt } from "../../depth.js";

// Fixed positions from a small seeded generator, so the stars never jump between renders.
function scatter(count, seed) {
  let n = seed;
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647;
  return Array.from({ length: count }, () => ({ x: next() * 440, y: next() * 900, r: 0.5 + next() * 0.7 }));
}
const FIELDS = [
  { stars: scatter(44, 11), className: "star-far" },
  { stars: scatter(12, 47), className: "star-near" },
];

/** Behind every screen: the colour of the hour, two depths of stars and a great yantra on the horizon. */
const Sky = () => (
  <div ref={useTilt()} aria-hidden="true" className="sky pointer-events-none fixed inset-0 mx-auto max-w-md overflow-hidden">
    {FIELDS.map(({ stars, className }) => (
      <svg key={className} viewBox="0 0 440 900" preserveAspectRatio="xMidYMid slice" className={`star-field ${className}`}>
        {stars.map((s, i) => <circle key={i} cx={s.x} cy={s.y} r={className === "star-near" ? s.r * 1.6 : s.r} />)}
      </svg>
    ))}
    <svg viewBox="-200 -200 400 400" className="horizon" fill="none" stroke="var(--accent)">
      {[196, 186, 120].map((r) => <circle key={r} r={r} />)}
      {Array.from({ length: 24 }, (_, i) => <path key={i} d="M0 -184 C34 -160 30 -136 0 -120 C-30 -136 -34 -160 0 -184Z" transform={`rotate(${i * 15})`} />)}
    </svg>
  </div>
);

export default Sky;
