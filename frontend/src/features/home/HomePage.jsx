import { ChevronRight, CircleUserRound, MessageSquareText, Moon, Phone, Sun } from "lucide-react";
import { useSelector } from "react-redux";
import { Link } from "react-router";
import { env } from "../../config/env.js";
import { useRecords } from "../../shared/data/localStore.js";
import { toggleTheme, useTheme } from "../../shared/theme.js";
import { formatDay, formatTime } from "../../shared/utils/dates.js";
import { selectUser } from "../auth/state/authSlice.js";
import { eventStatus, nextEvent } from "../events/events.js";
import AppIcon from "../../shared/ui/icons/AppIcon.jsx";
import KaalYantra from "./KaalYantra.jsx";

const REGISTER = { to: "/register", title: "रजिस्टर", text: "कार्यक्रम आणि दक्षिणा", icon: "register" };
const SAHITYA = { to: "/sahitya", title: "साहित्य", text: "पूजा साहित्य यादी", icon: "sahitya" };
const MILAN = { to: "/gun-milan", title: "गुण मिलन", text: "वर-वधू, 2 तासांत", icon: "milan" };
const KUNDALI = { to: "/kundali", title: "कुंडली", text: "जन्मपत्रिका PDF", icon: "kundali" };

const GUIDES = [
  { to: "/devpuja", title: "रोजची देवपूजा", text: "पूजा विधी, आरत्या आणि शंका", icon: "devpuja" },
  { to: "/san", title: "सण-उत्सव पूजा", text: "गुढीपाडव्यापासून सत्यनारायणापर्यंत", icon: "festival" },
  { to: "/upay", title: "१२ महिन्यांचे उपाय", text: "सोपे घरगुती उपाय", icon: "sun" },
];

// The admin sees both homes together.
const HOMES = {
  guruji: { events: true, services: [REGISTER, SAHITYA, MILAN, KUNDALI], guides: [] },
  yajman: { booking: true, services: [MILAN, KUNDALI], guides: GUIDES },
  admin: {
    booking: true, events: true, services: [REGISTER, SAHITYA, MILAN, KUNDALI],
    guides: [...GUIDES, { to: "/admin", title: "Admin", text: "पूजा, मुहूर्त, audio, नोंदणी", icon: "info" }],
  },
};

/** The most important thing on a yajman's home, so it is the only gold card. */
const BookingCard = () => (
  <Link viewTransition to="/booking" className="brass press relative z-1 flex items-center gap-4 rounded-3xl p-5 text-on-gold shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_6px_0_#8a5410,0_24px_30px_-12px_var(--shade)]">
    <span className="grid size-18 shrink-0 place-items-center rounded-2xl bg-white/45"><AppIcon name="booking" className="size-14" /></span>
    <span className="min-w-0 flex-1">
      <span className="block font-display text-2xl leading-snug font-bold text-balance">कोणती पूजा करायची आहे?</span>
      <span className="mt-1 flex items-center gap-1 text-lg font-semibold">पूजा बुक करा <ChevronRight size={22} aria-hidden="true" /></span>
    </span>
  </Link>
);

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
  const { booking, events: hasEvents, services, guides } = HOMES[useSelector(selectUser).role];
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
      <main className="space-y-4 px-4 pt-2 pb-6">
        {booking && <BookingCard />}
        <KaalYantra todayEvents={hasEvents ? today : []} />
        {hasEvents && <NextEvent event={nextEvent(events)} />}
        <nav aria-label="सेवा" className="relative z-1 grid grid-cols-2 gap-4">
          {services.map(({ to, title, text, icon }) => (
            <Link viewTransition key={to} to={to} className="card press emerge flex flex-col p-4">
              <span className="plinth"><AppIcon name={icon} className="size-13" /></span>
              <span className="mt-3 font-display text-xl leading-relaxed font-semibold">{title}</span>
              <span className="text-sm text-ash">{text}</span>
            </Link>
          ))}
          {guides.map(({ to, title, text, icon }) => (
            <Link viewTransition key={to} to={to} className="card press emerge col-span-2 flex items-center gap-4 p-4">
              <span className="plinth shrink-0"><AppIcon name={icon} className="size-13" /></span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-xl leading-relaxed font-semibold">{title}</span>
                <span className="block text-sm text-ash">{text}</span>
              </span>
              <ChevronRight className="shrink-0 text-accent" aria-hidden="true" />
            </Link>
          ))}
        </nav>
        <div className="grid grid-cols-2 gap-2">
          {[["/contact", "संपर्क", Phone], ["/feedback", "अभिप्राय", MessageSquareText]].map(([to, label, Icon]) => (
            <Link viewTransition key={to} to={to} className="flex min-h-12 items-center justify-center gap-2 rounded-xl font-semibold text-accent active:bg-raised"><Icon size={20} aria-hidden="true" /> {label}</Link>
          ))}
        </div>
      </main>
    </>
  );
};

export default HomePage;
