import { Schema, model } from "mongoose";

const WEEK_SECONDS = 7 * 24 * 60 * 60;

/** A push notification due at `fireAt` on one device (identified by its push endpoint). */
export const reminderSchema = new Schema({
  itemId: { type: String, required: true },
  endpoint: { type: String, required: true },
  p256dh: { type: String, required: true },
  auth: { type: String, required: true },
  title: { type: String, required: true },
  body: { type: String, default: "" },
  fireAt: { type: Date, required: true },
  sentAt: { type: Date, default: null },
  attempts: { type: Number, default: 0 },
});
reminderSchema.index({ endpoint: 1, itemId: 1 }, { unique: true });
reminderSchema.index({ sentAt: 1, fireAt: 1 });
// Old reminders clean themselves up a week after they were due.
reminderSchema.index({ fireAt: 1 }, { expireAfterSeconds: WEEK_SECONDS });

/** Reminder model. Imported only by the DAO layer. */
export const ReminderModel = model("Reminder", reminderSchema);
