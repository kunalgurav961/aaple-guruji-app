import { AArrowDown, AArrowUp, ChevronDown } from "lucide-react";
import AppIcon from "../../shared/ui/icons/AppIcon.jsx";
import { SANKALP } from "./content.js";

/** Keeps "॥ १ ॥" with the word before it and gives "जय देव... ॥" a line of its own. */
const setVerse = (text) => text.replace(/॥ (जय देवी?\.\.\. ॥)/g, "॥\n$1").replace(/ (॥|धृ\.|[१-९](?= ॥))/g, "\u00a0$1");

export const SizeButtons = ({ size }) => (
  <div className="flex">
    <button type="button" aria-label="अक्षर लहान करा" disabled={size.step === 0} onClick={() => size.setStep(size.step - 1)} className="press grid size-12 place-items-center rounded-full disabled:opacity-40"><AArrowDown size={25} /></button>
    <button type="button" aria-label="अक्षर मोठे करा" disabled={size.step === size.max} onClick={() => size.setStep(size.step + 1)} className="press grid size-12 place-items-center rounded-full disabled:opacity-40"><AArrowUp size={25} /></button>
  </div>
);

const StepIcon = ({ name }) => <span className="plinth mx-auto size-24!"><AppIcon name={name} className="size-18" /></span>;

/** Large diya. `lit` from 0 to 1 sets how bright it burns. */
export const Diya = ({ lit = 1, className = "w-44" }) => (
  <svg viewBox="0 0 160 150" className={`mx-auto ${className}`} aria-hidden="true">
    <defs>
      <radialGradient id="d-glow"><stop offset="0" stopColor="#ffd77f" stopOpacity="0.75" /><stop offset="1" stopColor="#f6bd4c" stopOpacity="0" /></radialGradient>
      <linearGradient id="d-brass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe6a8" /><stop offset="0.4" stopColor="#d1922a" /><stop offset="1" stopColor="#6d420b" /></linearGradient>
      <linearGradient id="d-flame" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#f08a1d" /><stop offset="0.55" stopColor="#ffd158" /><stop offset="1" stopColor="#fff8dd" /></linearGradient>
    </defs>
    <circle cx="80" cy="56" r="72" fill="url(#d-glow)" opacity={0.25 + 0.75 * lit} className="animate-flame" />
    <ellipse cx="80" cy="138" rx="52" ry="7" fill="#000" opacity="0.3" />
    <path d="M14 82c20 8 112 8 132 0-2 30-28 48-66 48S16 112 14 82z" fill="url(#d-brass)" />
    <ellipse cx="80" cy="83" rx="66" ry="9" fill="#5c3806" />
    <ellipse cx="80" cy="84" rx="58" ry="6" fill="#e7a93a" opacity="0.8" />
    <path d="M60 130h40l8 8H52z" fill="url(#d-brass)" />
    <g transform={`translate(80 84) scale(${0.6 + 0.4 * lit}) translate(-80 -84)`}>
      <path d="M80 16c17 24 22 36 22 47a22 22 0 0 1-44 0c0-11 5-23 22-47z" fill="url(#d-flame)" className="hero-flame" />
    </g>
  </svg>
);

/** One small lamp for each step; lamps up to the current step are burning. */
export const LampRow = ({ count, current }) => (
  <div className={`flex items-end px-4 pb-3 ${count > 6 ? "justify-between" : "justify-center gap-6"}`} role="progressbar" aria-valuemin={1} aria-valuemax={count} aria-valuenow={current} aria-label="पूजेची प्रगती">
    {Array.from({ length: count }, (_, i) => (
      <svg key={i} viewBox="0 0 24 30" className={i + 1 === current ? "w-7" : "w-5"} aria-hidden="true">
        {i < current && <path d="M12 2c5 7 6 10 6 13a6 6 0 0 1-12 0c0-3 1-6 6-13z" fill="var(--gold)" stroke={i + 1 === current ? "var(--accent)" : "none"} className="lamp-flame" />}
        <path d="M2 20h20c0 6-4 9-10 9S2 26 2 20z" fill={i < current ? "#c98a22" : "var(--raised)"} stroke="var(--edge)" strokeWidth={i < current ? 0 : 1.2} />
      </svg>
    ))}
  </div>
);

export const Mantra = ({ text }) => <p className="mantra slab verse text-accent">{setVerse(text)}</p>;
export const Verse = ({ text }) => <p className="verse px-2 text-center">{setVerse(text)}</p>;

/** What is said aloud within a point, and the words that follow it. */
const Said = ({ mantra, after }) => <>{mantra && <span lang="sa" className="verse my-1.5 block text-accent">{mantra}</span>}{after && <span className="block">{after}</span>}</>;

const Point = ({ item }) => {
  if (!Array.isArray(item)) return item;
  const [label, text, mantra, after] = item;
  return <><b className="text-accent">{label}:</b> {text}<Said mantra={mantra} after={after} /></>;
};

// नवरात्रातील रंग
const COLOURS = { "पिवळा": "#f7c625", "हिरवा": "#2f9e57", "राखाडी": "#8d929c", "नारंगी": "#f2811d", "पांढरा": "#ffffff", "लाल": "#d8303a", "निळा": "#2f62d9", "गुलाबी": "#ec6fa8", "जांभळा": "#7a44b8" };

/** A table as one card a row, so nothing needs sideways scrolling on a phone. */
const Table = ({ head, rows, colour }) => (
  <ul className="space-y-3">
    {rows.map(([first, ...cells]) => (
      <li key={first} className="slab rounded-2xl p-4">
        <h3 className="title text-lg">{first}</h3>
        <dl className="mt-1 space-y-1">
          {cells.map((cell, i) => (
            <div key={head[i + 1]} className="flex gap-3">
              <dt className="w-[38%] shrink-0 text-ash">{head[i + 1]}</dt>
              <dd className="reading flex min-w-0 items-center gap-2 font-semibold">
                {i + 1 === colour && <span aria-hidden="true" className="size-5 shrink-0 rounded-full border border-edge" style={{ background: COLOURS[cell] }} />}{cell}
              </dd>
            </div>
          ))}
        </dl>
      </li>
    ))}
  </ul>
);

const Sankalp = ({ who, onChange }) => (
  <div className="space-y-4">
    <div className="grid grid-cols-2 gap-3">
      <label className="font-semibold">तुमचे नाव<input value={who.name} maxLength={60} autoComplete="name" onChange={(e) => onChange({ ...who, name: e.target.value })} className="field mt-1 font-normal" /></label>
      <label className="font-semibold">गोत्र<input value={who.gotra} maxLength={40} onChange={(e) => onChange({ ...who, gotra: e.target.value })} className="field mt-1 font-normal" /></label>
    </div>
    <p className="mantra slab verse">
      {SANKALP.start}<span className="text-accent">{who.name.trim() || SANKALP.name}</span>{SANKALP.middle}
      <span className="text-accent">{who.gotra.trim() || SANKALP.gotra}</span>{SANKALP.end}
    </p>
  </div>
);

const Block = ({ block, who, onWho }) => {
  if (block.sankalp) return <Sankalp who={who} onChange={onWho} />;
  if (block.mantra) return <Mantra text={block.mantra} />;
  if (block.note) return <div className="rounded-2xl bg-tint p-4"><b className="text-accent">{block.note}</b><p className="reading">{block.text}</p></div>;
  if (block.p) return <p className="reading">{block.p}</p>;
  if (block.table) return <Table {...block.table} />;
  if (block.list) return (
    <ul className="space-y-2.5">
      {block.list.map((item, i) => <li key={i} className="reading relative pl-5 before:absolute before:top-[0.65em] before:left-0 before:size-2 before:rounded-full before:bg-gold"><Point item={item} /></li>)}
    </ul>
  );
  if (block.names) return (
    <ol className="space-y-2.5">
      {block.names.map(([name, act], i) => (
        <li key={name} className="slab flex items-center gap-3.5 rounded-2xl p-3.5">
          <span className="brass grid size-9 shrink-0 place-items-center rounded-full font-bold text-on-gold">{i + 1}</span>
          <span><span lang="sa" className="verse block text-accent">{name}</span><span className="block text-ash">{act}</span></span>
        </li>
      ))}
    </ol>
  );
  if (block.steps) return (
    <ol className="space-y-2.5">
      {block.steps.map((step) => [step].flat()).map(([name, text, mantra, after], i) => (
        <li key={name} className="slab flex gap-3.5 rounded-2xl p-3.5">
          <span className="brass grid size-9 shrink-0 place-items-center rounded-full font-bold text-on-gold">{i + 1}</span>
          {text === undefined
            ? <p className="reading self-center">{name}</p>
            : <div className="min-w-0"><b className="title text-lg">{name}</b><div className="reading">{text}<Said mantra={mantra} after={after} /></div></div>}
        </li>
      ))}
    </ol>
  );
  return (
    <ul className="divide-y divide-line">
      {block.items.map(([name, form, use]) => <li key={name} className="py-3 first:pt-0"><b className="text-accent">{name}</b><p>{form}</p><p className="text-ash">{use}</p></li>)}
    </ul>
  );
};

export const Blocks = ({ blocks, who, onWho }) => <div className="space-y-4">{blocks.map((b, i) => (
  <div key={i}>{b.h && <h3 className={`title text-lg ${b.p ? "" : "mt-6 mb-3"}`}>{b.h}</h3>}<Block block={b} who={who} onWho={onWho} /></div>
))}</div>;

/** A heading that opens to show its text. */
export const Topic = ({ id, title, blocks, open, children }) => (
  <details id={id} open={open || undefined} className="card">
    <summary className="flex min-h-14 items-center gap-3 px-4 py-3 text-lg font-semibold"><span className="flex-1">{title}</span><ChevronDown className="turn shrink-0 text-accent" aria-hidden="true" /></summary>
    <div className="border-t border-line p-4"><Blocks blocks={blocks} />{children}</div>
  </details>
);

/** The bar that stays at the bottom while going through the steps. */
export const StepBar = ({ children }) => (
  <div className="slab sticky bottom-0 z-1 -mx-4 mt-6 -mb-[calc(2rem+env(safe-area-inset-bottom))] grid grid-cols-[auto_1fr] gap-3 rounded-t-3xl px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">{children}</div>
);

export const StepTitle = ({ icon, title }) => <div className="text-center"><StepIcon name={icon} /><h2 className="mt-3 title text-2xl leading-relaxed text-balance">{title}</h2></div>;
