import Screen from "../../shared/ui/components/Screen.jsx";
import { useHeading } from "./useHeading.js";

const DIRECTIONS = ["उत्तर", "ईशान्य", "पूर्व", "आग्नेय", "दक्षिण", "नैऋत्य", "पश्चिम", "वायव्य"];

const NOTES = {
  waiting: "दिशा शोधत आहे...",
  none: "या उपकरणात दिशा सांगणारा सेन्सर नाही. लॅपटॉपमध्ये तो नसतो. फोनवर ॲप उघडा.",
  insecure: "दिशा दाखवण्यासाठी ॲप https पत्त्यावरून उघडावे लागते.",
  denied: "सेन्सरची परवानगी मिळाली नाही. ब्राउझरच्या सेटिंगमधून Motion sensors चालू करून पान पुन्हा उघडा.",
  ask: "दिशा दाखवण्यासाठी फोनच्या सेन्सरची परवानगी द्या.",
  on: "फोन सपाट धरा. दिशा चुकत असल्यास फोन हवेत इंग्रजी 8 सारखा फिरवा.",
};

const DishaPage = () => {
  const { status, rotation, heading, allow } = useHeading();

  return (
    <Screen title="दिशा यंत्र">
      <div className="pt-2 text-center" aria-live="off">
        <p className="title text-4xl leading-relaxed">{status === "on" ? DIRECTIONS[Math.round(heading / 45) % 8] : "8 दिशा"}</p>
        <p className="text-xl font-bold tabular-nums">{status === "on" ? `${heading}°` : "\u00a0"}</p>
      </div>

      <div className="relative mx-auto mt-5 aspect-square w-full max-w-sm" role="img" aria-label="आठ दिशा असलेले दिशा यंत्र">
        <div className="bezel absolute inset-[1%]" />
        <div className="plate absolute inset-[5%]" />
        <svg viewBox="-160 -160 320 320" className="absolute inset-0 size-full" style={{ transform: `rotate(${-rotation}deg)`, transition: "transform 150ms linear" }} aria-hidden="true">
          <defs>
            <radialGradient id="disha-glow"><stop offset="0" stopColor="var(--gold)" stopOpacity="0.4" /><stop offset="1" stopColor="var(--gold)" stopOpacity="0" /></radialGradient>
          </defs>
          <circle r="92" fill="url(#disha-glow)" />
          <circle r="90" fill="none" stroke="var(--accent)" strokeOpacity="0.4" />
          {Array.from({ length: 72 }, (_, i) => (
            <line key={i} y1="-140" y2={i % 9 === 0 ? -128 : -135} transform={`rotate(${i * 5})`} stroke={i % 9 === 0 ? "var(--accent)" : "var(--edge)"} strokeWidth={i % 9 === 0 ? 2.5 : 1} />
          ))}
          {DIRECTIONS.map((name, i) => (
            <text key={name} y="-103" transform={`rotate(${i * 45})`} textAnchor="middle" fontSize={i % 2 ? 16 : 20} fontWeight="700" fill={i === 0 ? "var(--accent)" : "var(--ink)"}>{name}</text>
          ))}
          {/* Each point is cut into a lit and a shaded face. The four main points lie on top. */}
          {[1, 3, 5, 7, 0, 2, 4, 6].map((i) => {
            const [tip, side, waist] = i % 2 ? [-58, 11, -20] : [-86, 15, -22];
            return (
              <g key={i} transform={`rotate(${i * 45})`} className="cast">
                <path d={`M0 ${tip} L${-side} ${waist} L0 0Z`} fill={i === 0 ? "#ffe09a" : "var(--facet-lit)"} />
                <path d={`M0 ${tip} L${side} ${waist} L0 0Z`} fill={i === 0 ? "#c27c17" : "var(--facet-dark)"} />
              </g>
            );
          })}
          <circle r="9" className="cast" fill="var(--gold)" stroke="#7a4a0a" strokeWidth="1.5" />
        </svg>
        <div className="glass absolute inset-[5%]" />
        <svg viewBox="0 0 32 30" className="absolute -top-3.5 left-1/2 w-8 -translate-x-1/2" aria-hidden="true"><path className="cast" d="M16 27 L4 4 Q16 9 28 4Z" fill="var(--gold)" stroke="#7a4a0a" strokeWidth="1.5" strokeLinejoin="round" /></svg>
      </div>

      <p className="mt-4 text-center text-ash" role="status">{NOTES[status]}</p>
      {status === "ask" && <button type="button" onClick={allow} className="btn-primary mt-3 w-full">परवानगी द्या</button>}
    </Screen>
  );
};

export default DishaPage;
