import { ReminderModel } from "../models/reminder.model.js";
import type { ReminderDocument, ReminderInput } from "../types/reminder.js";

/**
 * Creates or replaces the reminder for one record on one device.
 * @param input - Validated reminder.
 */
export async function upsertReminder(input: ReminderInput): Promise<void> {
  const { itemId, subscription, title, body, fireAt } = input;
  await ReminderModel.updateOne(
    { endpoint: subscription.endpoint, itemId },
    { $set: { ...subscription.keys, title, body, fireAt, sentAt: null, attempts: 0 } },
    { upsert: true }
  ).exec();
}

/**
 * Removes the reminder for one record on one device.
 * @param endpoint - Device push endpoint.
 * @param itemId - Record id.
 */
export async function deleteReminder(endpoint: string, itemId: string): Promise<void> {
  await ReminderModel.deleteOne({ endpoint, itemId }).exec();
}

/**
 * Atomically claims one due reminder, so two server instances never send it twice.
 * @param now - Current time.
 * @returns The claimed reminder or null when none is due.
 */
export async function claimDueReminder(now: Date): Promise<ReminderDocument | null> {
  return ReminderModel.findOneAndUpdate(
    { sentAt: null, fireAt: { $lte: now } },
    { $set: { sentAt: now }, $inc: { attempts: 1 } },
    { returnDocument: "after", sort: { fireAt: 1 } }
  ).exec();
}

/**
 * Puts a claimed reminder back in the queue for a later attempt.
 * @param id - Reminder id.
 * @param claimedAt - The claim being released; a reminder edited meanwhile is left alone.
 * @param retryAt - When to try again.
 */
export async function releaseReminder(id: string, claimedAt: Date, retryAt: Date): Promise<void> {
  await ReminderModel.updateOne(
    { _id: id, sentAt: claimedAt },
    { $set: { sentAt: null, fireAt: retryAt } }
  ).exec();
}

/**
 * Deletes every reminder of a device whose push subscription has ended.
 * @param endpoint - Device push endpoint.
 */
export async function deleteRemindersByEndpoint(endpoint: string): Promise<void> {
  await ReminderModel.deleteMany({ endpoint }).exec();
}
