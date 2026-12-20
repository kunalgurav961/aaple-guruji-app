import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, Navigate, useSearchParams } from "react-router";
import { GOOGLE_LOGIN_URL } from "../api/authApi.js";
import { selectAuth } from "../state/authSlice.js";
import InAppHelp from "../../install/InAppHelp.jsx";
import { isInAppBrowser } from "../../install/install.js";
import Logo from "../../../shared/ui/components/Logo.jsx";

const ERRORS = {
  cancelled: "Login पूर्ण झाले नाही. पुन्हा प्रयत्न करा.",
  failed: "Login झाले नाही. पुन्हा प्रयत्न करा.",
  setup: "Login सध्या सुरू नाही. थोड्या वेळाने प्रयत्न करा.",
};

const GoogleMark = () => (
  <svg viewBox="0 0 48 48" className="size-6" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.7 1.2 9.2 3.6l6.9-6.9C35.9 2.4 30.5 0 24 0 14.6 0 6.5 5.4 2.6 13.2l8 6.2C12.4 13.7 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M47 24.6c0-1.6-.2-3.1-.4-4.6H24v9h12.9c-.6 3-2.3 5.5-4.8 7.2l7.7 6C44.4 38 47 31.8 47 24.6z" />
    <path fill="#FBBC05" d="M10.5 28.6A14.5 14.5 0 0 1 9.8 24c0-1.6.3-3.1.8-4.6l-8-6.2A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.2 1.5-4.9 2.3-8.2 2.3-6.3 0-11.6-4.2-13.5-9.9l-8 6.2C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

const LoginPage = () => {
  const { user, isReady } = useSelector(selectAuth);
  const [params] = useSearchParams();
  const [opening, setOpening] = useState(false);
  const done = params.get("done") === "1";

  if (user) return <Navigate to={user.role ? "/" : "/signup"} replace />;
  if (!isReady) return <p role="status" className="grid min-h-dvh place-items-center text-ash">Login होत आहे...</p>;
  const error = ERRORS[done ? "failed" : params.get("error")];

  return (
    <main className="flex min-h-dvh flex-col justify-center gap-6 px-5 pt-[calc(2rem+env(safe-area-inset-top))] pb-[calc(2rem+env(safe-area-inset-bottom))]">
      <h1 className="sr-only">आपले गुरुजी, login</h1>
      <Logo />
      <p className="text-center text-lg">पूजा बुकिंग, रोजची देवपूजा, सण-उत्सव आणि गुरुजींची नोंदवही, सगळं एकाच ठिकाणी.</p>
      {error && <p role="alert" className="rounded-2xl bg-tint px-4 py-3 text-center font-semibold">{error}</p>}
      {isInAppBrowser ? <InAppHelp /> : (
        // A normal link, because Google's page must open as a full page.
        <a href={GOOGLE_LOGIN_URL} onClick={() => setOpening(true)} aria-busy={opening} className="btn-plain min-h-14! w-full text-lg!">
          <GoogleMark /> {opening ? "Google उघडत आहे..." : "Google ने login करा"}
        </a>
      )}
      <p className="text-center text-sm text-ash">
        पासवर्ड लागत नाही. पुढे गेल्यास तुम्ही <Link to="/privacy" className="font-semibold text-accent underline">माहितीचे धोरण</Link> मान्य करता.
      </p>
      <Link viewTransition to="/contact" className="mx-auto flex min-h-12 items-center px-4 font-semibold text-accent">संपर्क साधा</Link>
    </main>
  );
};

export default LoginPage;
