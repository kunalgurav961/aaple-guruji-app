import { SettingsModel } from "../models/settings.model.js";
import type { AppSettings } from "../types/settings.js";

const ID = "app";

/**
 * Reads the app-wide settings.
 * @returns The saved settings, or the defaults when the admin has not changed anything.
 */
export async function findSettings(): Promise<AppSettings> {
  const { iconSet } = (await SettingsModel.findById(ID).exec()) ?? new SettingsModel();
  return { iconSet };
}

/**
 * Replaces the app-wide settings.
 * @param settings - Validated settings.
 */
export async function saveSettings(settings: AppSettings): Promise<void> {
  await SettingsModel.updateOne({ _id: ID }, settings, { upsert: true, runValidators: true }).exec();
}
