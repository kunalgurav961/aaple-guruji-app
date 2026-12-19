import { useMemo, useSyncExternalStore } from "react";

// The guruji's own records live on the device first, because login is optional
// and the app must work offline. Signed-in users also get them synced to the server.
// Each account has its own space on the device; "guest" is used without login.
//
// A record is { id, kind, data, updatedAt, deleted, dirty }. `dirty` means the
// server doesn't have this version yet.

const OWNER_KEY = "ag:owner";
const GUEST = "guest";
const listeners = new Set();

const keyFor = (owner) => `ag:records:${owner}`;

export function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

/** Saves a value on the device. Returns false when storage is full or blocked. */
export function writeJson(key, value) {
  try {
    // Records are the user's own notes, kept on their device by design. Never store tokens here.
    // eslint-disable-next-line no-restricted-properties
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

let owner = readJson(OWNER_KEY, GUEST);
let records = readJson(keyFor(owner), []);

const notify = () => listeners.forEach((l) => l());

// Pick up changes made in another tab, so neither overwrites the other.
window.addEventListener("storage", (e) => {
  if (e.key !== OWNER_KEY && e.key !== keyFor(owner)) return;
  owner = readJson(OWNER_KEY, GUEST);
  records = readJson(keyFor(owner), []);
  notify();
});

function commit(next) {
  if (!writeJson(keyFor(owner), next)) return false;
  records = next;
  notify();
  return true;
}

function put(record) {
  return commit([...records.filter((r) => r.id !== record.id), record]);
}

export const newId = () =>
  crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

/** Creates or replaces a record. Returns false if the device couldn't store it. */
export function saveRecord(kind, id, data) {
  return put({ id, kind, data, updatedAt: Date.now(), deleted: false, dirty: true });
}

/** Deletes a record, leaving a marker so other devices delete it too. */
export function removeRecord(id) {
  const old = records.find((r) => r.id === id);
  return old ? put({ ...old, data: {}, updatedAt: Date.now(), deleted: true, dirty: true }) : true;
}

export function getRecord(kind, id) {
  return records.find((r) => r.kind === kind && r.id === id && !r.deleted)?.data;
}

export function getDirtyRecords() {
  return records.filter((r) => r.dirty);
}

export function getOwner() {
  return owner;
}

export const isGuest = () => owner === GUEST;

/** Takes the server's copies, except where this device changed the record after `sent` was posted. */
export function applyServerRecords(serverRecords, sent) {
  const sentAt = new Map(sent.map((r) => [r.id, r.updatedAt]));
  const byId = new Map(records.map((r) => [r.id, r]));
  for (const remote of serverRecords) {
    const local = byId.get(remote.id);
    if (local?.dirty && local.updatedAt !== sentAt.get(remote.id)) continue;
    byId.set(remote.id, { ...remote, dirty: false });
  }
  commit([...byId.values()]);
}

/** Switches to an account's records. Anything noted before login moves into the account. */
export function enterAccountSpace(userId) {
  if (owner === userId) return;
  const guestRecords = owner === GUEST ? records : [];
  const mine = readJson(keyFor(userId), []);
  const merged = [...mine, ...guestRecords.map((r) => ({ ...r, dirty: true }))];
  if (!writeJson(keyFor(userId), merged)) return;
  writeJson(OWNER_KEY, userId);
  if (owner === GUEST) localStorage.removeItem(keyFor(GUEST));
  owner = userId;
  records = merged;
  notify();
}

/** Back to the empty guest space after logout. Unsynced account records stay for the next login. */
export function leaveAccountSpace() {
  if (owner === GUEST) return;
  if (!records.some((r) => r.dirty)) localStorage.removeItem(keyFor(owner));
  localStorage.removeItem(OWNER_KEY);
  owner = GUEST;
  records = readJson(keyFor(GUEST), []);
  notify();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Live list of `{ id, ...data }` for one kind. */
export function useRecords(kind) {
  const all = useSyncExternalStore(subscribe, () => records);
  return useMemo(
    () => all.filter((r) => r.kind === kind && !r.deleted).map((r) => ({ ...r.data, id: r.id, updatedAt: r.updatedAt })),
    [all, kind]
  );
}
