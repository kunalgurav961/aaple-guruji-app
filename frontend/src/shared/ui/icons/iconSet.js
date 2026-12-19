import { useSyncExternalStore } from "react";
import { readJson, writeJson } from "../../data/localStore.js";
import big3d from "./sets/big-3d.js";

// The sets in src/icons. The admin picks one for everybody; the ids must match ICON_SETS in the backend.
// big-3d is part of the app's own code, so it is always there offline. The others load when chosen.
const DEFAULT = "big-3d";
export const ICON_SETS = [
  { id: DEFAULT, label: "मोठे 3D चित्र", load: async () => big3d },
  { id: "blue-gold", label: "निळा आणि सोनेरी", load: () => import("./sets/blue-gold.js").then((m) => m.default) },
  { id: "soft-3d", label: "रंगीत 3D", load: () => import("./sets/soft-3d.js").then((m) => m.default) },
  { id: "saffron", label: "भगवा उत्सव", load: () => import("./sets/saffron.js").then((m) => m.default) },
  { id: "engraved", label: "सोनेरी कोरीव", mono: true, load: () => import("./sets/engraved.js").then((m) => m.default) },
  { id: "gold-line", label: "साधी सोनेरी रेषा", mono: true, load: () => import("./sets/gold-line.js").then((m) => m.default) },
];

const KEY = "ag:app-icons"; // the last set this phone was told to show
const listeners = new Set();
let current = { id: DEFAULT, icons: big3d };

/** Shows a set and remembers it. An unknown id or a failed download leaves the icons as they are. */
export async function showIconSet(id) {
  const set = ICON_SETS.find((s) => s.id === id);
  if (!set || id === current.id) return;
  current = { id, mono: set.mono, icons: await set.load() };
  writeJson(KEY, id);
  listeners.forEach((l) => l());
}

export const showSavedIconSet = () => showIconSet(readJson(KEY, DEFAULT));

export const useIconSet = () => useSyncExternalStore((l) => {
  listeners.add(l);
  return () => listeners.delete(l);
}, () => current);
