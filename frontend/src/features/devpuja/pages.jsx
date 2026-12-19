import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ChevronDown, ChevronRight, Compass, Flower2, Music } from "lucide-react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { readJson, writeJson } from "../../shared/data/localStore.js";
import AppIcon from "../../shared/ui/icons/AppIcon.jsx";
import Diya3D from "../../shared/ui/diya/Diya3D.jsx";
import Screen from "../../shared/ui/components/Screen.jsx";
import { AARTIS, CLOSING, INFO, STEPS } from "./content.js";
import { Blocks, Diya, LampRow, Mantra, SizeButtons, StepIcon, Verse } from "./parts.jsx";
import { useReadingSize } from "./useReadingSize.js";
import "./devpuja.css";

const WHO_KEY = "ag:devpuja-sankalp";

export const MenuPage = () => (
  <Screen title="रोजची देवपूजा">
    <div className="space-y-4">
      <Diya3D fallback={<Diya />} />
      <p className="text-center text-ash">संपूर्ण आणि सोपे मार्गदर्शन</p>
      <Link viewTransition to="/devpuja/puja/1" className="btn-primary min-h-16! w-full text-xl!">पूजा सुरू करा <ArrowRight size={22} aria-hidden="true" /></Link>
      <p className="text-center text-sm text-ash">{STEPS.length} पायऱ्या, एका वेळी एक</p>
      {[
        { to: "/devpuja/aarti", title: "आरत्या आणि मंत्रपुष्पांजली", text: "गणपती, शंकर, दुर्गा, विठ्ठल", icon: "aarti" },
        { to: "/devpuja/mahiti", title: "माहिती आणि शंका", text: "तयारी, साहित्य, नियम, प्रश्न-उत्तरे", icon: "info" },
      ].map(({ to, title, text, icon }) => (
        <Link key={to} viewTransition to={to} className="card press flex items-center gap-4 p-4">
          <span className="plinth shrink-0"><AppIcon name={icon} className="size-13" /></span>
          <span className="min-w-0 flex-1"><span className="block font-display text-xl leading-relaxed font-semibold">{title}</span><span className="block text-ash">{text}</span></span>
          <ChevronRight className="shrink-0 text-accent" aria-hidden="true" />
        </Link>
      ))}
    </div>
  </Screen>
);

/** Keeps the phone's screen on during the puja, where the browser allows it. */
function useScreenOn() {
  useEffect(() => {
    let lock = null;
    let left = false;
    const ask = async () => {
      if (document.visibilityState !== "visible") return;
      lock = await navigator.wakeLock?.request("screen").catch(() => null);
      if (left) lock?.release();
    };
    ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      left = true;
      document.removeEventListener("visibilitychange", ask);
      lock?.release();
    };
  }, []);
}

const LINKS = {
  aarti: { to: "/devpuja/aarti", label: "आरत्या उघडा", Icon: Music },
  flowers: { to: "/devpuja/mahiti?open=flowers", label: "कोणत्या देवाला कोणते फूल?", Icon: Flower2 },
};

export const PujaPage = () => {
  const number = Number(useParams().step);
  const navigate = useNavigate();
  const size = useReadingSize();
  const [who, setWho] = useState(() => readJson(WHO_KEY, { name: "", gotra: "" }));
  useScreenOn();

  const step = STEPS[number - 1];
  const isDone = number === STEPS.length + 1;
  const go = (next) => {
    document.documentElement.dataset.dir = next < number ? "back" : "on";
    navigate(`/devpuja/puja/${next}`, { replace: true });
    window.scrollTo(0, 0);
  };
  const saveWho = (next) => {
    setWho(next);
    writeJson(WHO_KEY, next);
  };

  if (!step && !isDone) return <MenuPage />;
  const link = LINKS[step?.link];

  return (
    <Screen title={isDone ? "पूजा पूर्ण" : `पायरी ${number} / ${STEPS.length}`} back="/devpuja" action={<SizeButtons size={size} />}
      below={<LampRow count={STEPS.length} current={Math.min(number, STEPS.length)} />}>
      <article key={number} className="step-in min-h-[calc(100dvh-14.6rem)] space-y-5">
        {isDone ? (
          <div className="pt-8 text-center">
            <Diya3D className="h-72" fallback={<Diya className="w-60" />} />
            <p lang="sa" className="verse mt-6 text-accent">{CLOSING}</p>
          </div>
        ) : (
          <>
            <div className="text-center"><StepIcon name={step.icon} /><h2 className="mt-3 title text-2xl leading-relaxed text-balance">{step.title}</h2></div>
            <Blocks blocks={step.blocks} who={who} onWho={saveWho} />
            {link && <Link viewTransition to={link.to} state={{ from: `/devpuja/puja/${number}` }} className="btn-plain w-full"><link.Icon size={20} aria-hidden="true" /> {link.label}</Link>}
          </>
        )}
      </article>
      <div className="slab sticky bottom-0 z-1 -mx-4 mt-6 -mb-[calc(2rem+env(safe-area-inset-bottom))] grid grid-cols-[auto_1fr] gap-3 rounded-t-3xl px-4 pt-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
        {isDone
          ? <Link viewTransition to="/devpuja" className="btn-primary col-span-2">पूर्ण झाले</Link>
          : <>
            <button type="button" onClick={() => go(number - 1)} disabled={number === 1} aria-label="मागची पायरी" className="btn-plain"><ArrowLeft size={20} aria-hidden="true" /> मागे</button>
            <button type="button" onClick={() => go(number + 1)} className="btn-primary min-w-0">
              <span className="truncate">{number === STEPS.length ? "पूजा पूर्ण करा" : `पुढे: ${STEPS[number].title}`}</span><ArrowRight size={20} className="shrink-0" aria-hidden="true" />
            </button>
          </>}
      </div>
    </Screen>
  );
};

export const AartiListPage = () => {
  const { state } = useLocation();
  return (
    <Screen title="आरत्या आणि मंत्रपुष्पांजली" back={state?.from ?? "/devpuja"}>
      <ul className="space-y-3">
        {AARTIS.map((a) => (
          <li key={a.id}>
            <Link viewTransition to={`/devpuja/aarti/${a.id}`} state={state} className="card press flex min-h-18 items-center gap-3 p-4">
              <span className="min-w-0 flex-1"><span className="block font-display text-xl leading-relaxed font-semibold">{a.title}</span><span className="block truncate text-ash">{a.verses[0].text.split("\n")[0]}</span></span>
              <ChevronRight className="shrink-0 text-accent" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </Screen>
  );
};

export const AartiPage = () => {
  const { id } = useParams();
  const { state } = useLocation();
  const size = useReadingSize();
  useScreenOn();
  const index = AARTIS.findIndex((a) => a.id === id);
  if (index < 0) return <AartiListPage />;
  const aarti = AARTIS[index];
  const next = AARTIS[index + 1];
  return (
    <Screen title={aarti.title.replace("श्री ", "")} back={state?.from ?? "/devpuja/aarti"} action={<SizeButtons size={size} />}>
      <article key={id} className="space-y-5">
        {aarti.verses.map((v, i) => v.refrain
          ? <Mantra key={i} text={v.text} />
          : <Verse key={i} text={v.text} />)}
      </article>
      {next && <Link viewTransition replace to={`/devpuja/aarti/${next.id}`} state={state} className="btn-plain mt-8 w-full">पुढे: {next.title} <ArrowRight size={20} aria-hidden="true" /></Link>}
    </Screen>
  );
};

export const InfoPage = () => {
  const { state, search } = useLocation();
  const open = new URLSearchParams(search).get("open");
  useEffect(() => {
    if (open) document.getElementById(open)?.scrollIntoView({ block: "center" });
  }, [open]);
  return (
    <Screen title="माहिती आणि शंका" back={state?.from ?? "/devpuja"}>
      <div className="space-y-8">
        {INFO.map((group) => (
          <section key={group.title} className="space-y-3">
            <h2 className="title text-xl">{group.title}</h2>
            {group.intro && <p className="text-ash">{group.intro}</p>}
            {group.topics.map((t) => (
              <details key={t.id} id={t.id} open={t.id === open || undefined} className="card">
                <summary className="flex min-h-14 items-center gap-3 px-4 py-3 text-lg font-semibold"><span className="flex-1">{t.title}</span><ChevronDown className="turn shrink-0 text-accent" aria-hidden="true" /></summary>
                <div className="border-t border-line p-4">
                  <Blocks blocks={t.blocks} />
                  {t.link === "disha" && <Link viewTransition to="/disha" className="btn-plain mt-4 w-full"><Compass size={20} aria-hidden="true" /> दिशा यंत्र उघडा</Link>}
                </div>
              </details>
            ))}
          </section>
        ))}
      </div>
    </Screen>
  );
};
