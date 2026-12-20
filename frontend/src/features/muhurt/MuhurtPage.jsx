import { useState } from "react";
import { useMuhurts } from "../catalog/catalog.js";
import Lamp from "../../shared/ui/components/Lamp.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { formatDay, formatMonth, formatTime, toDateInput } from "../../shared/utils/dates.js";

const times = ({ from, to }) => [from, to].filter(Boolean).map(formatTime).join(" ते ");

const Card = ({ muhurt, isNext }) => (
  <li className={`card p-4 ${isNext ? "outline-3 outline-gold" : ""}`}>
    {isNext && <span className="tag brass mb-1 text-on-gold">पुढचा मुहूर्त</span>}
    <h3 className="font-display text-xl leading-relaxed font-semibold">{formatDay(muhurt.date)}</h3>
    <p className="font-semibold text-accent">{muhurt.kind}{times(muhurt) && `, ${times(muhurt)}`}</p>
    {muhurt.note && <p className="break-words text-ash">{muhurt.note}</p>}
  </li>
);

/** Splits a sorted list into months. */
const byMonth = (list) => Object.entries(Object.groupBy?.(list, (m) => m.date.slice(0, 7))
  ?? list.reduce((all, m) => ({ ...all, [m.date.slice(0, 7)]: [...(all[m.date.slice(0, 7)] ?? []), m] }), {}));

const Months = ({ list, nextId }) => byMonth(list).map(([month, items]) => (
  <section key={month} className="space-y-3">
    <h2 className="title text-xl">{formatMonth(`${month}-01`)}</h2>
    <ul className="space-y-3">{items.map((m) => <Card key={m.id} muhurt={m} isNext={m.id === nextId} />)}</ul>
  </section>
));

const MuhurtPage = () => {
  const { data = [], isPending, isError } = useMuhurts();
  const [kind, setKind] = useState("");
  const today = toDateInput(new Date());
  const kinds = [...new Set(data.map((m) => m.kind))];
  const list = data.filter((m) => !kind || m.kind === kind);
  const coming = list.filter((m) => m.date >= today);
  const past = list.filter((m) => m.date < today).reverse();

  return (
    <Screen title="वर्षाचे मुहूर्त">
      <div className="space-y-6">
        {kinds.length > 1 && (
          <div role="group" aria-label="प्रकार निवडा" className="flex flex-wrap gap-2">
            {["", ...kinds].map((k) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className="chip press">{k || "सर्व"}</button>)}
          </div>
        )}
        {isPending && <p role="status" className="py-10 text-center text-ash">मुहूर्त येत आहेत...</p>}
        {!isPending && coming.length === 0 && (
          <div className="py-10 text-center">
            <Lamp />
            <p className="title text-xl">{isError && data.length === 0 ? "मुहूर्त उघडले नाहीत" : "पुढचे मुहूर्त लवकरच"}</p>
            <p className="text-ash">{isError && data.length === 0 ? "इंटरनेट तपासा आणि पुन्हा उघडा." : "जोडल्यावर इथे दिसतील."}</p>
          </div>
        )}
        <Months list={coming} nextId={coming[0]?.id} />
        {past.length > 0 && (
          <details className="card">
            <summary className="flex min-h-14 items-center px-4 font-semibold">झालेले मुहूर्त ({past.length})</summary>
            <div className="space-y-6 border-t border-line p-4"><Months list={past} /></div>
          </details>
        )}
      </div>
    </Screen>
  );
};

export default MuhurtPage;
