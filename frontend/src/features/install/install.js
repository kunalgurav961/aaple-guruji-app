import { useSyncExternalStore } from "react";

const ua = navigator.userAgent;
export const isIphone = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
/** Browsers inside Instagram, Facebook and other apps. Google refuses to log people in there. */
export const isInAppBrowser = /FBAN|FBAV|FB_IAB|Instagram|; wv\)/.test(ua);
export const isInstalled = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

// Android's browser offers the install itself, once, soon after the page opens.
let offer = null;
const listeners = new Set();
const setOffer = (next) => {
  offer = next;
  listeners.forEach((l) => l());
};
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault(); // we show our own card in Marathi first
  setOffer(event);
});
window.addEventListener("appinstalled", () => setOffer(null));

export const useInstallOffer = () => useSyncExternalStore((l) => {
  listeners.add(l);
  return () => listeners.delete(l);
}, () => offer);

/** Opens the browser's own install question. It can be used only once. */
export async function install() {
  const event = offer;
  setOffer(null);
  await event?.prompt();
}

const SEEN_KEY = "ag:install-seen"; // for this visit only: gone when the tab is closed

export function wasSeen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === "1";
  } catch {
    return false;
  }
}

export function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, "1");
  } catch {
    // Storage is blocked: the card may show again in this visit.
  }
}
