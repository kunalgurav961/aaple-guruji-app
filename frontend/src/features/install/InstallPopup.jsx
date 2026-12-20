import { useEffect, useState } from "react";
import { Share, SquarePlus } from "lucide-react";
import { useLocation } from "react-router";
import Modal from "../../shared/ui/components/Modal.jsx";
import { install, isInAppBrowser, isInstalled, isIphone, markSeen, useInstallOffer, wasSeen } from "./install.js";

const DELAY_MS = 1200;
const PATHS = ["/", "/login"]; // never in the middle of a form or a puja

/** Asks once in every visit to put the app on the home screen, until it is there. */
const InstallPopup = () => {
  const offer = useInstallOffer();
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const canShow = (offer || (isIphone && !isInAppBrowser)) && PATHS.includes(pathname) && !isInstalled();

  useEffect(() => {
    if (!canShow || wasSeen()) return undefined;
    const timer = setTimeout(() => {
      markSeen();
      setOpen(true);
    }, DELAY_MS);
    return () => clearTimeout(timer);
  }, [canShow]);

  if (!open) return null;
  const close = () => setOpen(false);
  return (
    <Modal title="Home screen वर जोडा" onClose={close}>
      <img src="/icon-192.png" alt="" width="88" height="88" className="mx-auto mb-4 rounded-2xl shadow-[0_5px_0_var(--side),0_14px_20px_-6px_var(--shade)]" />
      <p className="mb-5 text-center text-lg">एका स्पर्शात उघडा, internet नसतानाही वापरा.</p>
      {offer ? (
        <button type="button" className="btn-primary w-full" onClick={() => { close(); install(); }}>जोडा</button>
      ) : (
        <ol className="space-y-3 text-lg">
          <li className="flex items-center gap-3"><Share className="shrink-0 text-accent" aria-hidden="true" /><span>1. ब्राउझरमधले <b>Share</b> दाबा</span></li>
          <li className="flex items-center gap-3"><SquarePlus className="shrink-0 text-accent" aria-hidden="true" /><span>2. <b>Add to Home Screen</b> निवडा</span></li>
        </ol>
      )}
      <button type="button" onClick={close} className="mt-3 min-h-12 w-full font-semibold text-accent">नंतर</button>
    </Modal>
  );
};

export default InstallPopup;
