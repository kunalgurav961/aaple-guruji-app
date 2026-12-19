/** समई: the lamp shown while a list is still empty. */
const Lamp = () => (
  <svg viewBox="0 0 120 110" className="mx-auto mb-4 w-32" aria-hidden="true">
    <defs>
      <radialGradient id="lamp-glow"><stop offset="0" stopColor="var(--gold)" stopOpacity="0.5" /><stop offset="1" stopColor="var(--gold)" stopOpacity="0" /></radialGradient>
      <linearGradient id="lamp-brass" x2="1" y2="1"><stop offset="0" stopColor="#ffe4a3" /><stop offset="0.45" stopColor="#f6bd4c" /><stop offset="1" stopColor="#8a5410" /></linearGradient>
    </defs>
    <circle cx="60" cy="46" r="46" fill="url(#lamp-glow)" className="animate-flame" />
    <path d="M60 18c9 13 13 21 13 29a13 13 0 0 1-26 0c0-8 4-16 13-29z" fill="var(--gold)" />
    <path d="M54 88h12l3 10h8a3 3 0 0 1 3 6H40a3 3 0 0 1 3-6h8z" fill="url(#lamp-brass)" />
    <path d="M20 66c0 18 18 27 40 27s40-9 40-27z" fill="url(#lamp-brass)" />
    <ellipse cx="60" cy="66" rx="40" ry="7" fill="#7d4d0d" stroke="#ffe4a3" strokeWidth="1.5" />
  </svg>
);

export default Lamp;
