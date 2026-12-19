import { useEffect, useRef } from "react";

// The depth of the app: layers shift as the phone tilts (or the pointer moves),
// and whatever is pressed leans towards the finger.
const LEAN = 14; // degrees of phone tilt that give the full effect
const layers = new Set();
const target = { x: 0, y: 0 };
const current = { x: 0, y: 0 };
let resting = null;
let frame = 0;

const clamp = (n) => Math.max(-1, Math.min(1, n));
const calm = () => document.documentElement.dataset.motion === "calm";

// Runs only until the layers catch up, so a still phone costs nothing.
function step() {
  current.x += (target.x - current.x) * 0.1;
  current.y += (target.y - current.y) * 0.1;
  for (const el of layers) {
    el.style.setProperty("--tx", current.x.toFixed(3));
    el.style.setProperty("--ty", current.y.toFixed(3));
  }
  const moving = Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.004;
  frame = moving ? requestAnimationFrame(step) : 0;
}

function aim(x, y) {
  if (calm() || layers.size === 0) return;
  target.x = clamp(x);
  target.y = clamp(y);
  if (!frame) frame = requestAnimationFrame(step);
}

function onTilt({ beta, gamma }) {
  if (beta === null || gamma === null) return;
  // However the phone is held becomes "level" after a moment.
  resting ??= { beta, gamma };
  resting.beta += (beta - resting.beta) * 0.01;
  resting.gamma += (gamma - resting.gamma) * 0.01;
  aim((gamma - resting.gamma) / LEAN, (beta - resting.beta) / LEAN);
}

function onPress(e) {
  const el = e.target.closest?.(".press");
  if (!el) return;
  const box = el.getBoundingClientRect();
  el.style.setProperty("--px", (((e.clientX - box.left) / box.width) * 2 - 1).toFixed(2));
  el.style.setProperty("--py", (((e.clientY - box.top) / box.height) * 2 - 1).toFixed(2));
}

export function startDepth() {
  addEventListener("pointermove", (e) => aim((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1), { passive: true });
  addEventListener("deviceorientation", onTilt, { passive: true });
  addEventListener("pointerdown", onPress, { passive: true });
  // A light tick under the finger. Screens with their own vibration replace it.
  addEventListener("click", (e) => {
    if (e.target.closest?.("a, button")) navigator.vibrate?.(8);
  }, { capture: true, passive: true });
  // Going back moves outwards instead of inwards.
  addEventListener("popstate", markBack);
}

export function markBack() {
  document.documentElement.dataset.nav = "back";
  setTimeout(() => delete document.documentElement.dataset.nav, 600);
}

/** The element receives --tx and --ty, each from -1 to 1. */
export function useTilt() {
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    layers.add(el);
    return () => layers.delete(el);
  }, []);
  return ref;
}
