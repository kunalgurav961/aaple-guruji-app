import type { Request, Response } from "express";
import { matchedData } from "express-validator";
import { findSettings, saveSettings } from "../DAO/settings.dao.js";
import type { AppSettings } from "../types/settings.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

/**
 * GET /api/v1/settings. Public: every phone needs to know which icons to show.
 * @param _req - Unused.
 * @param res - 200 with the settings.
 */
export const getSettings = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(res, 200, "Settings", await findSettings());
});

/**
 * PUT /api/v1/settings. Changes the settings for every user. Admin only.
 * @param req - Body validated by `settingsValidator`.
 * @param res - 200 with the saved settings.
 */
export const putSettings = asyncHandler(async (req: Request, res: Response) => {
  const settings = matchedData<AppSettings>(req, { locations: ["body"] });
  await saveSettings(settings);
  sendSuccess(res, 200, "Settings saved", settings);
});
