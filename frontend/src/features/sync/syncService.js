import { api } from "../../config/api.js";
import {
  applyServerRecords, getDirtyRecords, getOwner, subscribe,
} from "../../shared/data/localStore.js";
import { logger } from "../../shared/utils/logger.js";

const CHUNK = 50;
const DEBOUNCE_MS = 1500;
let activeUserId = null;
let running = null;
let timer = null;

async function run() {
  const userId = activeUserId;
  let pending = getDirtyRecords();
  do {
    const chunk = pending.slice(0, CHUNK);
    pending = pending.slice(CHUNK);
    const items = chunk.map(({ id, kind, data, updatedAt, deleted }) => ({ id, kind, data, updatedAt, deleted }));
    const res = await api.post("/sync", { items });
    // The user may have logged out or switched while the request was in flight.
    if (userId !== activeUserId || getOwner() !== userId) return;
    applyServerRecords(res.data.data.items, chunk);
  } while (pending.length > 0);
}

/** Pushes local changes and pulls the account's records. Does nothing without login. */
export function syncNow() {
  if (!activeUserId) return Promise.resolve();
  running ??= run().finally(() => {
    running = null;
  });
  return running;
}

const syncQuietly = () => syncNow().catch((e) => logger.warn("sync failed", e));

subscribe(() => {
  if (!activeUserId || getDirtyRecords().length === 0) return;
  clearTimeout(timer);
  timer = setTimeout(syncQuietly, DEBOUNCE_MS);
});
window.addEventListener("online", syncQuietly);
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "visible") syncQuietly();
});

/** Call after the device has switched to this account's records. */
export function startSync(userId) {
  activeUserId = userId;
  syncQuietly();
}

export function stopSync() {
  activeUserId = null;
  clearTimeout(timer);
}
