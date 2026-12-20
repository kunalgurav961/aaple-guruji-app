import { Router } from "express";
import {
  getPushKey, postFeedback, putReminder, removeReminder, sync,
} from "../controller/data.controller.js";
import { allow, authenticate } from "../middleware/auth.middleware.js";
import { limitTo } from "../middleware/rateLimit.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  deleteReminderValidator, feedbackValidator, reminderValidator, syncValidator,
} from "../validators/data.validator.js";

/** Sync, reminder and feedback routes, mounted at /api/v1. */
const dataRouter: Router = Router();

dataRouter.post("/sync", authenticate, allow("guruji"), syncValidator, validate, sync);
dataRouter.get("/reminders/key", getPushKey);
dataRouter.put("/reminders", limitTo(100), reminderValidator, validate, putReminder);
dataRouter.delete("/reminders", limitTo(100), deleteReminderValidator, validate, removeReminder);
dataRouter.post("/feedback", limitTo(10), feedbackValidator, validate, postFeedback);

export default dataRouter;
