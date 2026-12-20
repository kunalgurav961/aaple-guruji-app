import { useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import { readJson, writeJson } from "../../shared/data/localStore.js";
import GuideRow from "../../shared/ui/components/GuideRow.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { Blocks, SizeButtons, StepBar, StepTitle, Topic } from "../devpuja/parts.jsx";
import { useReadingSize } from "../devpuja/useReadingSize.js";
import { ABOUT, MONTHS } from "./content.js";
import "../devpuja/devpuja.css";

const SANKALP_KEY = "ag:upay-sankalp"; // { [month 1-12]: text }, kept on this phone only

/** This month first, then the ones to come. */
const inOrder = () => {
  const now = new Date().getMonth();
  return MONTHS.map((_, i) => (now + i) % 12);
};

export const UpayListPage = () => (
  <Screen title="१२ महिन्यांचे उपाय">
    <div className="space-y-4">
      <p className="text-center text-ash">सुख, शांती, आरोग्य आणि प्रगतीचा सोपा मार्ग</p>
      {inOrder().map((m, i) => (
        <GuideRow key={m} to={`/upay/${m + 1}`} icon={MONTHS[m].icon} title={MONTHS[m].name} text={MONTHS[m].theme}
          tag={i === 0 ? "चालू महिना" : undefined} />
      ))}
      {ABOUT.map((t) => <Topic key={t.id} {...t} />)}
      <Link viewTransition to="/contact" className="btn-plain w-full">संपर्क साधा</Link>
    </div>
  </Screen>
);

const Sankalp = ({ month }) => {
  const [text, setText] = useState(() => readJson(SANKALP_KEY, {})[month] ?? "");
  const save = (next) => {
    setText(next);
    writeJson(SANKALP_KEY, { ...readJson(SANKALP_KEY, {}), [month]: next });
  };
  return (
    <label className="card block p-4">
      <span className="title text-lg">या महिन्याचा संकल्प</span>
      <textarea value={text} maxLength={500} rows={3} onChange={(e) => save(e.target.value)} placeholder="इथे लिहा. या फोनवर आपोआप जतन होते." className="field mt-2" />
    </label>
  );
};

export const UpayMonthPage = () => {
  const month = Number(useParams().month);
  const navigate = useNavigate();
  const size = useReadingSize();
  const data = MONTHS[month - 1];
  if (!data) return <UpayListPage />;
  const at = (n) => ((n + 11) % 12) + 1; // after December comes January
  const go = (to, dir) => {
    document.documentElement.dataset.dir = dir;
    navigate(`/upay/${to}`, { replace: true });
    window.scrollTo(0, 0);
  };
  return (
    <Screen title={data.name} back="/upay" action={<SizeButtons size={size} />}>
      <article key={month} className="step-in min-h-[calc(100dvh-12rem)] space-y-5">
        <StepTitle icon={data.icon} title={data.theme} />
        <Blocks blocks={[{ note: "मुख्य हेतू", text: data.aim }, { h: "स्टेप बाय स्टेप उपाय", steps: data.steps }]} />
        <Sankalp month={month} />
      </article>
      <StepBar>
        <button type="button" onClick={() => go(at(month - 1), "back")} aria-label={`मागचा महिना, ${MONTHS[at(month - 1) - 1].name}`} className="btn-plain"><ArrowLeft size={20} aria-hidden="true" /> मागे</button>
        <button type="button" onClick={() => go(at(month + 1), "on")} className="btn-primary min-w-0"><span className="truncate">पुढे: {MONTHS[at(month + 1) - 1].name}</span><ArrowRight size={20} className="shrink-0" aria-hidden="true" /></button>
      </StepBar>
    </Screen>
  );
};
