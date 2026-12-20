import { createBrowserRouter, RouterProvider } from "react-router";
import AppLayout from "../app/layout/AppLayout.jsx";
import { AdminAartiPage, AdminMuhurtsPage, AdminPage, AdminPeoplePage, AdminPujasPage } from "../features/admin/pages.jsx";
import AccountPage from "../features/auth/ui/AccountPage.jsx";
import Guard from "../features/auth/ui/Guard.jsx";
import LoginPage from "../features/auth/ui/LoginPage.jsx";
import PrivacyPage from "../features/auth/ui/PrivacyPage.jsx";
import SignupPage from "../features/auth/ui/SignupPage.jsx";
import BookingPage from "../features/booking/BookingPage.jsx";
import ContactPage from "../features/contact/ContactPage.jsx";
import { AartiListPage, AartiPage, InfoPage, MenuPage, PujaPage } from "../features/devpuja/pages.jsx";
import DishaPage from "../features/disha/DishaPage.jsx";
import EventFormPage from "../features/events/ui/EventFormPage.jsx";
import RegisterPage from "../features/events/ui/RegisterPage.jsx";
import FeedbackPage from "../features/feedback/FeedbackPage.jsx";
import GunMilanPage from "../features/gunmilan/GunMilanPage.jsx";
import IconSetPage from "../features/icons/IconSetPage.jsx";
import HomePage from "../features/home/HomePage.jsx";
import KundaliPage from "../features/kundali/KundaliPage.jsx";
import MuhurtPage from "../features/muhurt/MuhurtPage.jsx";
import SahityaHistoryPage from "../features/sahitya/SahityaHistoryPage.jsx";
import SahityaPage from "../features/sahitya/SahityaPage.jsx";
import { FestivalListPage, FestivalPage, FestivalStepPage } from "../features/san/pages.jsx";
import { UpayListPage, UpayMonthPage } from "../features/upay/pages.jsx";
import NotFoundPage from "../shared/ui/pages/NotFoundPage.jsx";

// What each role may open. The admin may open everything. "/register" is the कार्यक्रम नोंदवही, not sign-up.
// जप (features/jap) is finished but hidden for now; add its route here to bring it back.
const FOR_EVERYONE = [
  { path: "/", element: <HomePage /> },
  { path: "/gun-milan", element: <GunMilanPage /> },
  { path: "/kundali", element: <KundaliPage /> },
  { path: "/muhurt", element: <MuhurtPage /> },
  { path: "/disha", element: <DishaPage /> },
  { path: "/feedback", element: <FeedbackPage /> },
  { path: "/account", element: <AccountPage /> },
];
const FOR_GURUJI = [
  { path: "/register", element: <RegisterPage /> },
  { path: "/register/new", element: <EventFormPage /> },
  { path: "/register/:id", element: <EventFormPage /> },
  { path: "/sahitya", element: <SahityaPage /> },
  { path: "/sahitya/history", element: <SahityaHistoryPage /> },
  { path: "/sahitya/:id", element: <SahityaPage /> },
];
const FOR_YAJMAN = [
  { path: "/booking", element: <BookingPage /> },
  { path: "/devpuja", element: <MenuPage /> },
  { path: "/devpuja/puja/:step", element: <PujaPage /> },
  { path: "/devpuja/aarti", element: <AartiListPage /> },
  { path: "/devpuja/aarti/:id", element: <AartiPage /> },
  { path: "/devpuja/mahiti", element: <InfoPage /> },
  { path: "/san", element: <FestivalListPage /> },
  { path: "/san/:id", element: <FestivalPage /> },
  { path: "/san/:id/:step", element: <FestivalStepPage /> },
  { path: "/upay", element: <UpayListPage /> },
  { path: "/upay/:month", element: <UpayMonthPage /> },
];
const FOR_ADMIN = [
  { path: "/admin", element: <AdminPage /> },
  { path: "/admin/pujas", element: <AdminPujasPage /> },
  { path: "/admin/muhurts", element: <AdminMuhurtsPage /> },
  { path: "/admin/aarti", element: <AdminAartiPage /> },
  { path: "/admin/people", element: <AdminPeoplePage /> },
  { path: "/admin/icons", element: <IconSetPage /> },
];

const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/login", element: <LoginPage /> },
      { path: "/signup", element: <SignupPage /> },
      { path: "/privacy", element: <PrivacyPage /> },
      { path: "/contact", element: <ContactPage /> },
      { element: <Guard />, children: FOR_EVERYONE },
      { element: <Guard roles={["guruji"]} />, children: FOR_GURUJI },
      { element: <Guard roles={["yajman"]} />, children: FOR_YAJMAN },
      { element: <Guard roles={[]} />, children: FOR_ADMIN },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

const AppRoutes = () => <RouterProvider router={router} />;

export default AppRoutes;
