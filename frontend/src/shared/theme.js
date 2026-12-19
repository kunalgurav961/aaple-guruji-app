import { useSyncExternalStore } from "react";
import { readJson, writeJson } from "./data/localStore.js";

// "night" is the default look; "day" is for reading in sunlight.
const KEY = "ag:theme";
const MOTION_KEY = "ag:motion";
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const root = document.documentElement;
const listeners = new Set();
// null follows the phone's own "reduce motion" setting until the user chooses here.
let motion = readJson(MOTION_KEY, null);
const hasMotion = () => motion ?? !reduced.matches;
let theme = readJson(KEY, "night") === "day" ? "day" : "night";

/** The sky behind every screen follows the real time of day. */
function skyFor(hour) {
  if (hour >= 4 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 16) return "day";
  if (hour >= 16 && hour < 20) return "dusk";
  return "night";
}

function apply() {
  root.dataset.theme = theme;
  root.dataset.motion = hasMotion() ? "full" : "calm";
  root.dataset.sky = skyFor(new Date().getHours());
  document.querySelector('meta[name="theme-color"]').content = theme === "day" ? "#f0f1f9" : "#0c1024";
}

function changed() {
  apply();
  listeners.forEach((l) => l());
}

export function startTheme() {
  apply();
  setInterval(apply, 60_000);
  reduced.addEventListener("change", changed);
}

export function toggleTheme() {
  theme = theme === "day" ? "night" : "day";
  writeJson(KEY, theme);
  changed();
}

export function setMotion(on) {
  motion = on;
  writeJson(MOTION_KEY, on);
  changed();
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useTheme = () => useSyncExternalStore(subscribe, () => theme);
export const useMotion = () => useSyncExternalStore(subscribe, hasMotion);
