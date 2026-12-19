import { sendNotification } from "web-push";
import { env } from "../config/env.js";
import {
  claimDueReminder,
  deleteRemindersByEndpoint,
  releaseReminder,
} from "../DAO/reminder.dao.js";

const POLL_MS = 30_000;
const RETRY_MS = 60_000;
const MAX_ATTEMPTS = 5;
const PUSH_TTL_SECONDS = 12 * 60 * 60;

const vapidDetails = {
  subject: env.VAPID_SUBJECT,
  publicKey: env.VAPID_PUBLIC_KEY,
  privateKey: env.VAPID_PRIVATE_KEY,
};

/** Whether VAPID keys are configured. */
export const pushEnabled = Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);

/** Sends every due reminder, one at a time. */
async function sendDueReminders(): Promise<void> {
  for (;;) {
    const now = new Date();
    const reminder = await claimDueReminder(now);
    if (!reminder) return;
    try {
      await sendNotification(
        { endpoint: reminder.endpoint, keys: { p256dh: reminder.p256dh, auth: reminder.auth } },
        JSON.stringify({ title: reminder.title, body: reminder.body, tag: reminder.itemId }),
        { TTL: PUSH_TTL_SECONDS, urgency: "high", timeout: 10_000, vapidDetails }
      );
    } catch (err) {
      const status = (err as { statusCode?: number }).statusCode;
      if (status === 404 || status === 410) {
        await deleteRemindersByEndpoint(reminder.endpoint);
      } else if (reminder.attempts < MAX_ATTEMPTS) {
        await releaseReminder(reminder._id.toString(), now, new Date(Date.now() + RETRY_MS));
      }
      console.error(`Reminder push failed (status ${status ?? "network"})`);
    }
  }
}

/** Starts the reminder poller. Does nothing when push isn't configured. */
export function startReminderScheduler(): void {
  if (!pushEnabled) {
    console.warn("VAPID keys missing: reminders are disabled");
    return;
  }
  let running = false;
  const tick = async (): Promise<void> => {
    if (running) return;
    running = true;
    try {
      await sendDueReminders();
    } catch (err) {
      console.error("Reminder poll failed", err);
    } finally {
      running = false;
    }
  };
  void tick();
  setInterval(() => void tick(), POLL_MS);
}
