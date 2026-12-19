import { api } from "../../../config/api.js";

// Reminders are sent by the server as push notifications, so they ring even when
// the app is closed. They work without login: the browser's push address identifies the phone.

const READY_MS = 10_000;

function toKeyBytes(base64url) {
  const base64 = base64url.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
}

const sameKey = (a, b) => a?.byteLength === b.length && new Uint8Array(a).every((n, i) => n === b[i]);

const isSupported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
export const canNotify = () => isSupported() && Notification.permission === "granted";

/** `ready` never settles if the service worker could not start, so it gets a time limit. */
const ready = () => Promise.race([
  navigator.serviceWorker.ready,
  new Promise((_, reject) => { setTimeout(() => reject(new Error("service worker not ready")), READY_MS); }),
]);

async function findSubscription() {
  const registration = await ready();
  const key = toKeyBytes((await api.get("/reminders/key")).data.data.publicKey);
  const old = await registration.pushManager.getSubscription();
  if (old && sameKey(old.options.applicationServerKey, key)) return old;
  await old?.unsubscribe(); // made for an earlier server key, which can no longer send to it
  return registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
}

let finding = null;

/** One at a time: two overlapping requests to subscribe spoil each other. */
function getSubscription() {
  finding ??= findSubscription().finally(() => {
    finding = null;
  });
  return finding;
}

function explain(cause) {
  if (cause.isAxiosError) return "इंटरनेट किंवा server शी संपर्क झाला नाही.";
  if (navigator.brave) return "Brave मध्ये brave://settings/privacy उघडून \"Use Google services for push messaging\" चालू करा आणि Brave पुन्हा सुरू करा.";
  return "या ब्राउझरची नोटिफिकेशन सेवा चालत नाही. Chrome मध्ये ॲप उघडा.";
}

/** Schedules a reminder. Throws an Error with a Marathi message when it can't. */
export async function scheduleReminder({ itemId, title, body, fireAt }) {
  if (!window.isSecureContext) throw new Error("नोटिफिकेशनसाठी ॲप https पत्त्यावरून उघडावे लागते.");
  if (!isSupported()) throw new Error("या ब्राउझरमध्ये नोटिफिकेशन चालत नाही. ॲप होम स्क्रीनवर जोडून उघडा.");
  if ((await Notification.requestPermission()) !== "granted") {
    throw new Error("नोटिफिकेशन बंद आहे. ब्राउझरच्या सेटिंगमधून या ॲपला परवानगी द्या.");
  }
  try {
    const { endpoint, keys } = (await getSubscription()).toJSON();
    await api.put("/reminders", { itemId, title, body, fireAt: fireAt.toISOString(), subscription: { endpoint, keys } });
  } catch (cause) {
    throw new Error(explain(cause), { cause });
  }
}

export async function cancelReminder(itemId) {
  if (!isSupported()) return;
  const registration = await navigator.serviceWorker.getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (subscription) await api.delete("/reminders", { data: { itemId, endpoint: subscription.endpoint } });
}
