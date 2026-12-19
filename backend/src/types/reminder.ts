import type { reminderSchema } from "../models/reminder.model.js";
import type { HydratedDocument, InferSchemaType } from "mongoose";

/** Hydrated reminder document. */
export type ReminderDocument = HydratedDocument<InferSchemaType<typeof reminderSchema>>;

/** Validated body for PUT /reminders. */
export interface ReminderInput {
  itemId: string;
  subscription: { endpoint: string; keys: { p256dh: string; auth: string } };
  title: string;
  body: string;
  fireAt: Date;
}
