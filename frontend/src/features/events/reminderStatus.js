import { useSyncExternalStore } from "react";
import { readJson, writeJson } from "../../shared/data/localStore.js";

// Which reminders are really set on this phone: { [eventId]: fireAt in ms }.
// Kept apart from the synced entry, because each phone has its own notifications.
const KEY = "ag:reminders";
const listeners = new Set();
let scheduled = readJson(KEY, {});

export function setReminderStatus(id, fireAt) {
  scheduled = Object.fromEntries(Object.entries(scheduled).filter(([key, at]) => key !== id && at > Date.now()));
  if (fireAt) scheduled[id] = fireAt.getTime();
  writeJson(KEY, scheduled);
  listeners.forEach((l) => l());
}

export function useReminderStatus(id) {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => scheduled[id]
  );
}

// Reminders already shown inside the app, so none appears twice: { [eventId]: fireAt in ms }.
const SEEN_KEY = "ag:reminders-seen";
const DAY_MS = 86_400_000;

export const wasSeen = (id, fireAt) => readJson(SEEN_KEY, {})[id] === fireAt.getTime();

export function markSeen(id, fireAt) {
  const recent = Object.entries(readJson(SEEN_KEY, {})).filter(([, at]) => at > Date.now() - 2 * DAY_MS);
  writeJson(SEEN_KEY, { ...Object.fromEntries(recent), [id]: fireAt.getTime() });
}
