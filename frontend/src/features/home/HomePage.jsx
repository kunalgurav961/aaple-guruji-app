import { ChevronRight, CircleUserRound, MessageSquareText, Moon, Sun } from "lucide-react";
import { Link } from "react-router";
import { env } from "../../config/env.js";
import { useRecords } from "../../shared/data/localStore.js";
import { toggleTheme, useTheme } from "../../shared/theme.js";
import { formatDay, formatTime } from "../../shared/utils/dates.js";
import { eventStatus, nextEvent } from "../events/events.js";
import AppIcon from "../../shared/ui/icons/AppIcon.jsx";
import KaalYantra from "./KaalYantra.jsx";

const SERVICES = [
  { to: "/register", title: "रजिस्टर", text: "कार्यक्रम आणि दक्षिणा", icon: "register" },
  { to: "/sahitya", title: "साहित्य", text: "पूजा साहित्य यादी", icon: "sahitya" },
  { to: "/gun-milan", title: "गुण मिलन", text: "वर-वधू, 2 तासांत", icon: "milan" },
  { to: "/kundali", title: "कुंडली", text: "ब्रँडेड जन्मपत्रिका", icon: "kundali" },
];

const NextEvent = ({ event }) => (
  <Link viewTransition to={event ? "/register" : "/register/new"} className="card press relative z-1 flex items-center gap-3 p-4">
    <span className="min-w-0 flex-1">
      <span className="block font-semibold text-accent">{event ? eventStatus(event).label : "पुढे कार्यक्रम नाही"}</span>
      <span className="block truncate font-display text-xl leading-relaxed font-semibold">{event ? event.title : "नवीन कार्यक्रम नोंदवा"}</span>
      {event && <span className="block truncate text-ash">{event.yajman}, {formatDay(event.startDate)}, {formatTime(event.time)}</span>}
    </span>
    <ChevronRight className="shrink-0 text-accent" aria-hidden="true" />
  </Link>
);

const HomePage = () => {
  const events = useRecords("event");
  const theme = useTheme();
  const today = events.filter((e) => eventStatus(e).type === "today");

  return (
    <>
      <header className="flex items-center gap-2.5 px-4 pt-[calc(0.75rem+env(safe-area-inset-top))]">
        <h1 className="flex-1 translate-y-1 title text-2xl leading-loose">{env.APP_NAME}</h1>
        <button type="button" onClick={toggleTheme} aria-label={theme === "day" ? "रात्रीचा रंग लावा" : "उन्हात वाचण्यासाठी उजळ रंग लावा"}
          className="grid size-12 place-items-center rounded-full knob press">
          {theme === "day" ? <Moon size={24} strokeWidth={1.8} /> : <Sun size={24} strokeWidth={1.8} />}
        </button>
        <Link viewTransition to="/account" aria-label="माझे खाते" className="grid size-12 place-items-center rounded-full knob press"><CircleUserRound size={25} strokeWidth={1.8} /></Link>
      </header>
      <main className="space-y-4 px-4 pb-6">
        <KaalYantra todayEvents={today} />
        <NextEvent event={nextEvent(events)} />
        <nav aria-label="सेवा" className="relative z-1 grid grid-cols-2 gap-4">
          {SERVICES.map(({ to, title, text, icon }) => (
            <Link viewTransition key={to} to={to} className="card press emerge flex flex-col p-4">
              <span className="plinth"><AppIcon name={icon} className="size-13" /></span>
              <span className="mt-3 font-display text-xl leading-relaxed font-semibold">{title}</span>
              <span className="text-sm text-ash">{text}</span>
            </Link>
          ))}
          <Link viewTransition to="/devpuja" className="card press emerge col-span-2 flex items-center gap-4 p-4">
            <span className="plinth shrink-0"><AppIcon name="devpuja" className="size-13" /></span>
            <span className="min-w-0 flex-1">
              <span className="block font-display text-xl leading-relaxed font-semibold">रोजची देवपूजा</span>
              <span className="block text-sm text-ash">पूजा विधी, आरत्या आणि शंका</span>
            </span>
            <ChevronRight className="shrink-0 text-accent" aria-hidden="true" />
          </Link>
        </nav>
        <Link viewTransition to="/feedback" className="flex min-h-12 items-center justify-center gap-2 rounded-xl font-semibold text-accent active:bg-raised">
          <MessageSquareText size={20} aria-hidden="true" /> अभिप्राय द्या
        </Link>
      </main>
    </>
  );
};

export default HomePage;
