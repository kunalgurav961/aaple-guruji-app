import { Schema, model } from "mongoose";
import { ICON_SETS } from "../types/settings.js";

/** App-wide settings. There is only ever one document, with `_id` "app". */
export const settingsSchema = new Schema(
  {
    _id: { type: String, default: "app" },
    iconSet: { type: String, enum: ICON_SETS, required: true, default: "big-3d" },
  },
  { timestamps: true }
);

/** Settings model. Imported only by the DAO layer. */
export const SettingsModel = model("Settings", settingsSchema);
