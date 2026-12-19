/* eslint-disable react-refresh/only-export-components */
// Shows everything in src/icons. For the team only: the app does not link to it and the build leaves it out.
import { StrictMode, useState } from "react";
import { createRoot } from "react-dom/client";
import { ExternalLink, Moon, Rotate3d, Sun } from "lucide-react";
import "@fontsource/mukta/400.css";
import "@fontsource/mukta/600.css";
import "@fontsource/mukta/700.css";
import "@fontsource-variable/anek-devanagari/wdth.css";
import "./icons.css";
import { startTheme, toggleTheme, useTheme } from "../../src/shared/theme.js";
import Diya3D from "../../src/shared/ui/diya/Diya3D.jsx";
import { startDepth } from "../../src/shared/depth.js";
import models from "../../src/icons/3d-models/models.json";

const SETS = [["blue-gold", "A. निळा आणि सोनेरी"], ["soft-3d", "B. रंगीत 3D"], ["saffron", "C. भगवा उत्सव"], ["engraved", "D. सोनेरी कोरीव"], ["big-3d", "E. मोठे 3D चित्र"], ["gold-line", "F. साधी सोनेरी रेषा"]];
const CATEGORIES = { puja: "पूजा", flowers: "फुले आणि पाने", music: "संगीत", books: "पुस्तक आणि वही", astrology: "ज्योतिष आणि दिशा", events: "कार्यक्रम", "money-and-contact": "दक्षिणा आणि संपर्क", actions: "बटणे" };

const pictures = import.meta.glob(["../../src/icons/*/{blue-gold,soft-3d,saffron}/*.svg", "../../src/icons/*/big-3d/*.webp"], { eager: true, query: "?url", import: "default" });
const drawings = import.meta.glob("../../src/icons/*/{engraved,gold-line}/*.svg", { eager: true, query: "?raw", import: "default" });
const library = Object.entries({ ...pictures, ...drawings }).map(([path, data]) => {
  const [category, set, file] = path.split("/").slice(-3);
  return { path, data, category, set, name: file.replace(/\.\w+$/, "") };
});
const previews = import.meta.glob("../../src/icons/3d-models/previews/*.jpg", { eager: true, query: "?url", import: "default" });
const files = Object.keys(import.meta.glob("../../src/icons/3d-models/*.glb", { query: "?url" }));

const inlineSvg = (svg) => (el) => {
  if (el && !el.firstChild) el.append(new DOMParser().parseFromString(svg, "image/svg+xml").documentElement);
};
const Icon = ({ item }) => item.path in drawings
  ? <span ref={inlineSvg(item.data)} className="mono mx-auto mb-1 block size-14" aria-hidden="true" />
  : <img src={item.data} alt="" loading="lazy" className="mx-auto mb-1 size-14 object-contain" />;

const Library = ({ set }) => Object.entries(CATEGORIES).map(([id, title]) => {
  const items = library.filter((i) => i.category === id && i.set === set);
  return items.length > 0 && (
    <section key={id} className="space-y-4">
      <h2 className="title text-xl leading-relaxed">{title} <span className="text-sm text-ash">{id}/{set}</span></h2>
      <ul className="grid grid-cols-4 gap-x-2 gap-y-4 sm:grid-cols-8">
        {items.map((i) => <li key={i.path} className="text-center text-sm wrap-anywhere text-ash"><Icon item={i} />{i.name}</li>)}
      </ul>
    </section>
  );
});

const Model = ({ model }) => {
  const [open, setOpen] = useState(false);
  const { title } = model;
  const stored = files.some((f) => f.endsWith(`/${model.file}.glb`));
  return (
    <li className="card overflow-hidden">
      <div className="relative aspect-video bg-page">
        {open
          ? <iframe title={title} src={`https://sketchfab.com/models/${model.id}/embed?autostart=1&ui_theme=dark&dnt=1`} allow="autoplay; fullscreen" className="size-full" />
          : <button type="button" onClick={() => setOpen(true)} className="size-full"><img src={previews[`../../src/icons/3d-models/previews/${model.file}.jpg`]} alt="" className="size-full object-cover" /><span className="btn-primary absolute inset-x-0 bottom-3 mx-auto w-max"><Rotate3d size={20} aria-hidden="true" /> फिरवून पाहा</span></button>}
      </div>
      <div className="p-4">
        <h3 className="font-display text-xl leading-relaxed font-semibold">{title}</h3>
        <p>{stored ? "Library मध्ये आहे" : "Download बाकी (Sketchfab login लागतं)"}</p>
        <p className="text-sm text-ash">{model.faces.toLocaleString("en-IN")} faces. {model.by}, {model.lic}</p>
        <a href={model.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-accent">मूळ पान <ExternalLink size={16} aria-hidden="true" /></a>
      </div>
    </li>
  );
};

const App = () => {
  const theme = useTheme();
  const [set, setSet] = useState("blue-gold");
  return (
    <main className="mx-auto max-w-4xl space-y-10 px-4 pt-6 pb-16">
      <header className="flex items-start gap-3">
        <div className="flex-1"><h1 className="title text-3xl leading-relaxed">Icons library</h1><p className="text-ash">{library.length} icons, src/icons मध्ये category नुसार.</p></div>
        <button type="button" onClick={toggleTheme} aria-label="दिवस किंवा रात्र रंग बदला" className="knob press grid size-12 shrink-0 place-items-center rounded-full">{theme === "day" ? <Moon size={24} /> : <Sun size={24} />}</button>
      </header>
      <div role="group" aria-label="संच" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {SETS.map(([id, label]) => <button key={id} type="button" aria-pressed={set === id} onClick={() => setSet(id)} className={set === id ? "btn-primary" : "btn-plain"}>{label}</button>)}
      </div>
      <Library set={set} />
      <section className="space-y-4">
        <h2 className="title text-2xl leading-relaxed">3D models</h2>
        <div className="card p-4 text-center"><Diya3D className="h-72" /><h3 className="font-display text-xl leading-relaxed font-semibold">मातीची पणती (आपली)</h3><p className="text-ash">panati.glb, ॲपमध्ये हीच वापरली आहे</p></div>
        <ul className="grid gap-4 sm:grid-cols-2">{models.map((m) => <Model key={m.id} model={m} />)}</ul>
      </section>
    </main>
  );
};

startTheme();
startDepth();
createRoot(document.getElementById("root")).render(<StrictMode><App /></StrictMode>);
