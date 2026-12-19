import { useEffect, useState } from "react";

// iPhones have this, and so do newer versions of Chrome, so its presence alone
// does not mean that we must ask: first listen, and ask only if nothing arrives.
const canAsk = () => typeof window.DeviceOrientationEvent?.requestPermission === "function";
const EVENTS = ["deviceorientationabsolute", "deviceorientation"];
const SMOOTH = 0.25; // share of each new reading, so the needle does not tremble
const ASK_AFTER_MS = 1000;
const GIVE_UP_AFTER_MS = 3000;

/** Degrees clockwise from north, or null when the event does not know where north is. */
function readHeading(e) {
  if (e.webkitCompassHeading >= 0) return e.webkitCompassHeading; // iPhone; -1 means not calibrated
  return e.absolute && e.alpha !== null ? 360 - e.alpha : null;
}

/**
 * Phone heading in degrees clockwise from north.
 * status: "waiting", "ask" (needs a tap), "on", "none" (no compass), "denied", "insecure" (not https).
 */
export function useHeading() {
  const [status, setStatus] = useState(window.isSecureContext ? "waiting" : "insecure");
  const [allowed, setAllowed] = useState(false);
  // Not wrapped at 360, so the dial turns the short way past north.
  const [rotation, setRotation] = useState(0);

  useEffect(() => {
    let started = false;
    const onMove = (e) => {
      const raw = readHeading(e);
      if (raw === null) return;
      const heading = raw + (window.screen.orientation?.angle ?? 0);
      const share = started ? SMOOTH : 1;
      started = true;
      setStatus("on");
      setRotation((old) => old + ((((heading - old) % 360 + 540) % 360) - 180) * share);
    };
    EVENTS.forEach((name) => window.addEventListener(name, onMove));
    const mayAsk = canAsk() && !allowed;
    const timer = setTimeout(() => setStatus((s) => (s === "waiting" ? (mayAsk ? "ask" : "none") : s)), mayAsk ? ASK_AFTER_MS : GIVE_UP_AFTER_MS);
    return () => {
      EVENTS.forEach((name) => window.removeEventListener(name, onMove));
      clearTimeout(timer);
    };
  }, [allowed]);

  const allow = async () => {
    try {
      const granted = (await window.DeviceOrientationEvent.requestPermission()) === "granted";
      setStatus(granted ? "waiting" : "denied");
      setAllowed(granted);
    } catch {
      setStatus("denied");
    }
  };

  return { status, rotation, heading: ((Math.round(rotation) % 360) + 360) % 360, allow };
}
