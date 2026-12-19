import type { Request, Response } from "express";
import { matchedData } from "express-validator";
import { env } from "../config/env.js";
import { createFeedback } from "../DAO/feedback.dao.js";
import { deleteReminder, upsertReminder } from "../DAO/reminder.dao.js";
import { findRecordsByUser, saveNewerRecords } from "../DAO/sync.dao.js";
import { pushEnabled } from "../services/push.service.js";
import type { FeedbackInput } from "../types/feedback.js";
import type { ReminderInput } from "../types/reminder.js";
import type { SyncRecord } from "../types/sync.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * POST /api/v1/sync. Saves the client's changed records and returns all of the user's records.
 * @param req - Authenticated; body validated by `syncValidator`.
 * @param res - 200 with `{ items }`.
 */
export const sync = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) throw new AppError(401, "Authentication required");
  const userId = req.user._id.toString();
  // Built from req.body (already validated): matchedData drops unknown keys inside `data`.
  const { items } = req.body as { items: SyncRecord[] };
  const now = Date.now();
  await saveNewerRecords(
    userId,
    // A device clock set in the future must not win every later conflict.
    items.map(({ id, kind, data, updatedAt, deleted }) => ({
      id, kind, data, deleted, updatedAt: Math.min(updatedAt, now),
    }))
  );
  sendSuccess(res, 200, "Synced", { items: await findRecordsByUser(userId) });
});

/**
 * GET /api/v1/reminders/key. Returns the VAPID public key the browser subscribes with.
 * @param _req - Unused.
 * @param res - 200 with `{ publicKey }`.
 */
export const getPushKey = asyncHandler(async (_req: Request, res: Response) => {
  if (!pushEnabled) throw new AppError(503, "Reminders are not configured");
  sendSuccess(res, 200, "Push key", { publicKey: env.VAPID_PUBLIC_KEY });
});

/**
 * PUT /api/v1/reminders. Schedules (or reschedules) a reminder. No login needed.
 * @param req - Body validated by `reminderValidator`.
 * @param res - 200 with `data: null`.
 */
export const putReminder = asyncHandler(async (req: Request, res: Response) => {
  if (!pushEnabled) throw new AppError(503, "Reminders are not configured");
  await upsertReminder(matchedData<ReminderInput>(req, { locations: ["body"] }));
  sendSuccess(res, 200, "Reminder saved", null);
});

/**
 * DELETE /api/v1/reminders. Cancels a reminder. Idempotent.
 * @param req - Body validated by `deleteReminderValidator`.
 * @param res - 200 with `data: null`.
 */
export const removeReminder = asyncHandler(async (req: Request, res: Response) => {
  const { endpoint, itemId } = matchedData<{ endpoint: string; itemId: string }>(req, { locations: ["body"] });
  await deleteReminder(endpoint, itemId);
  sendSuccess(res, 200, "Reminder removed", null);
});

/**
 * POST /api/v1/feedback. Stores feedback. No login needed.
 * @param req - Body validated by `feedbackValidator`.
 * @param res - 201 with `data: null`.
 */
export const postFeedback = asyncHandler(async (req: Request, res: Response) => {
  await createFeedback(matchedData<FeedbackInput>(req, { locations: ["body"] }));
  sendSuccess(res, 201, "Feedback received", null);
});
