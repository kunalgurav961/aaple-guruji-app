import { BookOpenText, Compass, House, Plus } from "lucide-react";
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from "react-router";
import ReminderAlarm from "../../features/events/ui/ReminderAlarm.jsx";
import Sky from "../../shared/ui/components/Sky.jsx";
import MalaIcon from "../../shared/ui/components/MalaIcon.jsx";

// Screens reached from the bar. Forms hide it, so nothing competes with their own button.
const LEFT = [
  { to: "/", label: "मुख्य", Icon: House },
  { to: "/register", label: "रजिस्टर", Icon: BookOpenText },
];
const RIGHT = [
  { to: "/jap", label: "जप", Icon: MalaIcon },
  { to: "/disha", label: "दिशा", Icon: Compass },
];
const NAV_PATHS = [...LEFT, ...RIGHT].map((t) => t.to);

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

const BottomNav = () => (
  <nav aria-label="मुख्य नेव्हिगेशन" className="dock fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-20 mx-auto max-w-[26.5rem] rounded-3xl">
    <div className="grid grid-cols-5 items-center">
      {LEFT.map((t) => <Tab key={t.to} {...t} />)}
      <Link viewTransition to="/register/new" aria-label="नवीन नोंद" className="mx-auto -mt-8 grid size-17 place-items-center rounded-full orb press">
        <Plus size={30} strokeWidth={2.4} aria-hidden="true" />
      </Link>
      {RIGHT.map((t) => <Tab key={t.to} {...t} />)}
    </div>
  </nav>
);

/** Phone-width column; on a computer it sits in the middle of the page. */
const AppLayout = () => {
  const { pathname } = useLocation();
  const hasNav = NAV_PATHS.includes(pathname);
  return (
    <div className={`relative mx-auto min-h-dvh max-w-md overflow-x-clip ${hasNav ? "pb-[calc(6.5rem+env(safe-area-inset-bottom))]" : ""}`}>
      <Sky />
      <div className="relative"><Outlet /></div>
      {hasNav && <BottomNav />}
      <ReminderAlarm />
      <ScrollRestoration />
    </div>
  );
};

export default AppLayout;
