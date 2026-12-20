import { ArrowLeft, ArrowRight, Music } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router";
import GuideRow from "../../shared/ui/components/GuideRow.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { useScreenOn } from "../../shared/useScreenOn.js";
import { Blocks, LampRow, SizeButtons, StepBar, StepTitle, Topic } from "../devpuja/parts.jsx";
import { useReadingSize } from "../devpuja/useReadingSize.js";
import { ABOUT, FESTIVALS } from "./content.js";
import "../devpuja/devpuja.css";

export const FestivalListPage = () => (
  <Screen title="सण-उत्सव पूजा">
    <div className="space-y-4">
      <p className="text-center text-ash">घरच्या घरी सण व विशेष पूजा कशा कराव्यात?</p>
      {FESTIVALS.map((f) => <GuideRow key={f.id} to={`/san/${f.id}`} icon={f.icon} title={f.short} text={f.hint} />)}
      {ABOUT.map((t) => <Topic key={t.id} {...t} />)}
    </div>
  </Screen>
);

export const FestivalPage = () => {
  const { id } = useParams();
  const festival = FESTIVALS.find((f) => f.id === id);
  if (!festival) return <FestivalListPage />;
  return (
    <Screen title={festival.short} back="/san">
      <div className="space-y-4">
        <StepTitle icon={festival.icon} title={festival.title} />
        {festival.intro && <p className="reading">{festival.intro}</p>}
        {festival.steps.map((s, i) => <GuideRow key={s.title} to={`/san/${id}/${i + 1}`} icon={s.icon} title={s.title} />)}
      </div>
    </Screen>
  );
};

export const FestivalStepPage = () => {
  const params = useParams();
  const number = Number(params.step);
  const navigate = useNavigate();
  const size = useReadingSize();
  useScreenOn();

  const festival = FESTIVALS.find((f) => f.id === params.id);
  const step = festival?.steps[number - 1];
  if (!step) return <FestivalPage />;
  const home = `/san/${festival.id}`;
  const next = festival.steps[number];
  const go = (to) => {
    document.documentElement.dataset.dir = to < number ? "back" : "on";
    navigate(`${home}/${to}`, { replace: true });
    window.scrollTo(0, 0);
  };

  return (
    <Screen title={festival.short} back={home} action={<SizeButtons size={size} />} below={<LampRow count={festival.steps.length} current={number} />}>
      <article key={number} className="step-in min-h-[calc(100dvh-14.6rem)] space-y-5">
        <StepTitle icon={step.icon} title={step.title} />
        <Blocks blocks={step.blocks} />
        {step.link === "aarti" && <Link viewTransition to="/devpuja/aarti" state={{ from: `${home}/${number}` }} className="btn-plain w-full"><Music size={20} aria-hidden="true" /> आरत्या उघडा</Link>}
      </article>
      <StepBar>
        <button type="button" onClick={() => go(number - 1)} disabled={number === 1} className="btn-plain"><ArrowLeft size={20} aria-hidden="true" /> मागे</button>
        {next
          ? <button type="button" onClick={() => go(number + 1)} className="btn-primary min-w-0"><span className="truncate">पुढे: {next.title}</span><ArrowRight size={20} className="shrink-0" aria-hidden="true" /></button>
          : <Link viewTransition to={home} className="btn-primary">पूर्ण झाले</Link>}
      </StepBar>
    </Screen>
  );
};
