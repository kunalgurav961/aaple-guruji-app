import { Router } from "express";
import { getSettings, putSettings } from "../controller/settings.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { settingsValidator } from "../validators/settings.validator.js";

/** App-wide settings, mounted at /api/v1/settings. */
const settingsRouter: Router = Router();

settingsRouter.get("/", getSettings);
settingsRouter.put("/", authenticate, requireAdmin, settingsValidator, validate, putSettings);

export default settingsRouter;
