import { createBrowserRouter, RouterProvider } from "react-router";
import AppLayout from "../app/layout/AppLayout.jsx";
import AccountPage from "../features/auth/ui/AccountPage.jsx";
import { AartiListPage, AartiPage, InfoPage, MenuPage, PujaPage } from "../features/devpuja/pages.jsx";
import DishaPage from "../features/disha/DishaPage.jsx";
import EventFormPage from "../features/events/ui/EventFormPage.jsx";
import RegisterPage from "../features/events/ui/RegisterPage.jsx";
import FeedbackPage from "../features/feedback/FeedbackPage.jsx";
import GunMilanPage from "../features/gunmilan/GunMilanPage.jsx";
import IconSetPage from "../features/icons/IconSetPage.jsx";
import HomePage from "../features/home/HomePage.jsx";
import JapPage from "../features/jap/JapPage.jsx";
import KundaliPage from "../features/kundali/KundaliPage.jsx";
import SahityaHistoryPage from "../features/sahitya/SahityaHistoryPage.jsx";
import SahityaPage from "../features/sahitya/SahityaPage.jsx";
import NotFoundPage from "../shared/ui/pages/NotFoundPage.jsx";

// Login is optional, so no route is guarded. "/register" is the कार्यक्रम नोंदवही, not sign-up.
const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { path: "/", element: <HomePage /> },
      { path: "/register", element: <RegisterPage /> },
      { path: "/register/new", element: <EventFormPage /> },
      { path: "/register/:id", element: <EventFormPage /> },
      { path: "/sahitya", element: <SahityaPage /> },
      { path: "/sahitya/history", element: <SahityaHistoryPage /> },
      { path: "/sahitya/:id", element: <SahityaPage /> },
      { path: "/gun-milan", element: <GunMilanPage /> },
      { path: "/kundali", element: <KundaliPage /> },
      { path: "/devpuja", element: <MenuPage /> },
      { path: "/devpuja/puja/:step", element: <PujaPage /> },
      { path: "/devpuja/aarti", element: <AartiListPage /> },
      { path: "/devpuja/aarti/:id", element: <AartiPage /> },
      { path: "/devpuja/mahiti", element: <InfoPage /> },
      { path: "/disha", element: <DishaPage /> },
      { path: "/jap", element: <JapPage /> },
      { path: "/feedback", element: <FeedbackPage /> },
      { path: "/account", element: <AccountPage /> },
      { path: "/account/icons", element: <IconSetPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);

const AppRoutes = () => <RouterProvider router={router} />;

export default AppRoutes;
