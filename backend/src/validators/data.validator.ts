import { body, type ValidationChain } from "express-validator";
import { SYNC_KINDS } from "../types/sync.js";

const MAX_ITEMS = 50;
const MAX_DATA_CHARS = 20_000;

/** Real browser push services. Stops the server being used to call arbitrary URLs. */
const PUSH_HOSTS = [
  /^fcm\.googleapis\.com$/,
  /^([a-z0-9-]+\.)*push\.services\.mozilla\.com$/,
  /^([a-z0-9-]+\.)*notify\.windows\.com$/,
  /^([a-z0-9-]+\.)*push\.apple\.com$/,
];

/**
 * Checks that a push endpoint belongs to a known browser push service.
 * @param value - Candidate URL.
 * @returns True when allowed.
 */
function isPushEndpoint(value: unknown): boolean {
  if (typeof value !== "string" || value.length > 1000) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.port && PUSH_HOSTS.some((h) => h.test(url.hostname));
  } catch {
    return false;
  }
}

/** Validation chain for POST /sync. */
export const syncValidator: ValidationChain[] = [
  body("items").isArray({ max: MAX_ITEMS }).withMessage(`Send at most ${MAX_ITEMS} items`),
  body("items.*.id").isString().isLength({ min: 1, max: 64 }),
  body("items.*.kind").isString().isIn([...SYNC_KINDS]),
  body("items.*.data")
    .isObject()
    .custom((v: unknown) => JSON.stringify(v).length <= MAX_DATA_CHARS)
    .withMessage("Item is too large"),
  body("items.*.updatedAt").isInt({ min: 0 }).toInt(),
  body("items.*.deleted").isBoolean({ strict: true }),
];

/** Validation chain for PUT /reminders. */
export const reminderValidator: ValidationChain[] = [
  body("itemId").isString().isLength({ min: 1, max: 64 }),
  body("subscription.endpoint").custom(isPushEndpoint).withMessage("Unsupported push service"),
  body("subscription.keys.p256dh").isString().isLength({ min: 1, max: 200 }),
  body("subscription.keys.auth").isString().isLength({ min: 1, max: 100 }),
  body("title").isString().trim().isLength({ min: 1, max: 150 }),
  body("body").isString().trim().isLength({ max: 300 }),
  body("fireAt").isISO8601().toDate(),
];

/** Validation chain for DELETE /reminders. */
export const deleteReminderValidator: ValidationChain[] = [
  body("itemId").isString().isLength({ min: 1, max: 64 }),
  body("endpoint").isString().isLength({ min: 1, max: 1000 }),
];

/** Validation chain for POST /feedback. */
export const feedbackValidator: ValidationChain[] = [
  body("name").isString().trim().isLength({ min: 2, max: 80 }).withMessage("Name is required"),
  body("mobile").optional({ values: "falsy" }).matches(/^[6-9]\d{9}$/).withMessage("Invalid mobile number"),
  body("message").isString().trim().isLength({ min: 3, max: 2000 }).withMessage("Message is required"),
];
