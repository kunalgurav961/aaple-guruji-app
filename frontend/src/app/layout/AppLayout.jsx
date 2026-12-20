import { BookOpenText, CalendarDays, CalendarPlus, Compass, Flame, House, Plus } from "lucide-react";
import { useSelector } from "react-redux";
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from "react-router";
import { keepsRecords, selectUser } from "../../features/auth/state/authSlice.js";
import InstallPopup from "../../features/install/InstallPopup.jsx";
import ReminderAlarm from "../../features/events/ui/ReminderAlarm.jsx";
import Sky from "../../shared/ui/components/Sky.jsx";

// Screens reached from the bar. Forms hide it, so nothing competes with their own button.
const HOME = { to: "/", label: "मुख्य", Icon: House };
const REST = [
  { to: "/muhurt", label: "मुहूर्त", Icon: CalendarDays },
  { to: "/disha", label: "दिशा", Icon: Compass },
];
const BARS = {
  guruji: {
    left: [HOME, { to: "/register", label: "रजिस्टर", Icon: BookOpenText }],
    main: { to: "/register/new", label: "नवीन नोंद", Icon: Plus },
  },
  yajman: {
    left: [HOME, { to: "/devpuja", label: "देवपूजा", Icon: Flame }],
    main: { to: "/booking", label: "पूजा बुक करा", Icon: CalendarPlus },
  },
};

const Tab = ({ to, label, Icon }) => (
  <NavLink viewTransition to={to} end className={({ isActive }) =>
    `flex min-h-16 flex-col items-center justify-center text-sm press transition-colors ${isActive ? "font-bold text-accent" : "text-ash"}`}>
    {({ isActive }) => (
      <>
        <span className={`grid h-8 w-14 place-items-center rounded-full transition duration-200 ${isActive ? "well -translate-y-0.5" : ""}`}><Icon size={23} strokeWidth={1.8} aria-hidden="true" /></span>
        {label}
      </>
    )}
  </NavLink>
);

const BottomNav = ({ left, main }) => (
  <nav aria-label="मुख्य नेव्हिगेशन" className="dock fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-[26.5rem] rounded-3xl">
    <div className="grid grid-cols-5 items-center">
      {left.map((t) => <Tab key={t.to} {...t} />)}
      <Link viewTransition to={main.to} aria-label={main.label} className="mx-auto -mt-8 grid size-17 place-items-center rounded-full orb press">
        <main.Icon size={30} strokeWidth={2.4} aria-hidden="true" />
      </Link>
      {REST.map((t) => <Tab key={t.to} {...t} />)}
    </div>
  </nav>
);

/** Phone-width column; on a computer it sits in the middle of the page. */
const AppLayout = () => {
  const { pathname } = useLocation();
  const user = useSelector(selectUser);
  const bar = user?.role && (BARS[user.role] ?? BARS.guruji); // the admin gets the guruji's bar
  const hasNav = Boolean(bar) && [...bar.left, ...REST].some((t) => t.to === pathname);
  return (
    <div className={`relative mx-auto min-h-dvh max-w-md overflow-x-clip ${hasNav ? "pb-[calc(6.5rem+env(safe-area-inset-bottom))]" : ""}`}>
      <Sky />
      <div className="relative"><Outlet /></div>
      {hasNav && <BottomNav {...bar} />}
      {keepsRecords(user) && <ReminderAlarm />}
      <InstallPopup />
      <ScrollRestoration />
    </div>
  );
};

export default AppLayout;
