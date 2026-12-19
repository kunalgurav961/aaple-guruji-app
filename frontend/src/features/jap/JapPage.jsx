import { useState } from "react";
import { RotateCcw } from "lucide-react";
import { readJson, writeJson } from "../../shared/data/localStore.js";
import { useTilt } from "../../shared/depth.js";
import Modal from "../../shared/ui/components/Modal.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";

const KEY = "ag:jap";
const MALA = 108;

// Bead 108 sits at the top, beside the larger meru bead that closes the mala.
const BEADS = Array.from({ length: MALA }, (_, i) => {
  // Laid out leftwards from the meru, so the mala itself turns clockwise as it is counted.
  const angle = -((i + 1) / (MALA + 1)) * 2 * Math.PI - Math.PI / 2;
  return { x: 143 * Math.cos(angle), y: 143 * Math.sin(angle) };
});

const JapPage = () => {
  const [total, setTotal] = useState(() => readJson(KEY, 0));
  const [confirming, setConfirming] = useState(false);
  const malas = Math.floor(total / MALA);
  // Right after the 108th count the full mala stays visible until the next tap.
  const count = total > 0 && total % MALA === 0 ? MALA : total % MALA;

  // Every count slides the mala by one bead, like passing it through the fingers.
  // The meru takes one extra step, so the turn never runs backwards.
  const slid = total + Math.floor(Math.max(0, total - 1) / MALA);

  const store = (next) => {
    setTotal(next);
    writeJson(KEY, next);
  };
  const tap = () => {
    const next = total + 1;
    navigator.vibrate?.(next % MALA === 0 ? [200, 100, 200] : 15);
    store(next);
  };

  return (
    <Screen title="जप" action={
      <button type="button" onClick={() => setConfirming(true)} disabled={total === 0} aria-label="शून्यापासून सुरू करा" className="grid size-12 place-items-center rounded-full disabled:opacity-40"><RotateCcw size={22} /></button>
    }>
      <button ref={useTilt()} type="button" onClick={tap} aria-label={`जप मोजा, सध्या ${count}`}
        className="group scene mx-auto mt-2 block aspect-square w-full max-w-sm touch-manipulation rounded-full select-none">
        <span className="solid relative block size-full">
          <svg viewBox="-160 -160 320 320" className="absolute inset-0 size-full" aria-hidden="true">
            <defs>
              <radialGradient id="jap-glow">
                <stop offset="0.35" stopColor="var(--gold)" stopOpacity={0.15 + 0.45 * (count / MALA)} />
                <stop offset="1" stopColor="var(--gold)" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="bead"><stop offset="0" stopColor="#fff3cf" /><stop offset="0.45" stopColor="#f6bd4c" /><stop offset="1" stopColor="#9a5a0e" /></radialGradient>
              <radialGradient id="bead-off"><stop offset="0" stopColor="var(--bead-top)" /><stop offset="1" stopColor="var(--bead-low)" /></radialGradient>
            </defs>
            <circle r="140" fill="url(#jap-glow)" />
            {total > 0 && <circle key={total} r="118" fill="none" stroke="var(--gold)" strokeWidth={count === MALA ? 10 : 4} className="animate-pulse-out" />}
          </svg>
          <span className="absolute inset-0" style={{ transform: "translateZ(22px)" }}>
            <svg viewBox="-160 -160 320 320" aria-hidden="true" className="mala size-full overflow-visible" style={{ transform: `rotate(${(slid * 360) / (MALA + 1)}deg)` }}>
              <circle r="143" fill="none" stroke="var(--accent)" strokeOpacity="0.5" />
              {BEADS.map((b, i) => (
                <circle key={i} cx={b.x} cy={b.y} r={i === count - 1 ? 6.4 : 4} fill={i < count ? "url(#bead)" : "url(#bead-off)"} />
              ))}
              <circle cy="-143" r="8.5" fill="url(#bead)" stroke="var(--accent)" strokeWidth="1.5" />
            </svg>
          </span>
          <span className="bezel absolute inset-[16%]" style={{ transform: "translateZ(8px)" }} />
          <span className="dome sink absolute inset-[18.5%] grid place-content-center">
            <svg viewBox="-100 -100 200 200" className="absolute inset-0 size-full" aria-hidden="true">
              {Array.from({ length: 12 }, (_, i) => (
                <path key={i} d="M0 -96 C29 -82 25 -68 0 -58 C-25 -68 -29 -82 0 -96Z" transform={`rotate(${i * 30})`} fill="none" stroke="var(--accent)" strokeOpacity="0.28" />
              ))}
            </svg>
            <span key={total} className="count font-display text-7xl leading-none font-semibold tabular-nums">{count}</span>
            <span className="mt-1 text-accent">{count === MALA ? "माळ पूर्ण" : `${MALA} पैकी`}</span>
          </span>
        </span>
      </button>
      <p className="mt-4 text-center text-ash">मोजण्यासाठी वर्तुळावर टॅप करा</p>
      <dl className="card mt-5 grid grid-cols-2 divide-x divide-line py-4 text-center tabular-nums">
        <div><dt className="text-ash">माळा</dt><dd className="text-3xl font-bold text-accent">{malas}</dd></div>
        <div><dt className="text-ash">एकूण जप</dt><dd className="text-3xl font-bold text-accent">{total}</dd></div>
      </dl>
      {confirming && (
        <Modal title="शून्यापासून सुरू करायचे?" onClose={() => setConfirming(false)}>
          <p className="mb-5">{malas} माळा आणि {total} जपांची मोजणी पुसली जाईल.</p>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => setConfirming(false)} className="btn-plain">राहू द्या</button>
            <button type="button" onClick={() => { store(0); setConfirming(false); }} className="btn-primary">सुरू करा</button>
          </div>
        </Modal>
      )}
    </Screen>
  );
};

export default JapPage;
