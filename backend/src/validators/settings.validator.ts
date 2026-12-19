import { body, type ValidationChain } from "express-validator";
import { ICON_SETS } from "../types/settings.js";

/** Validation chain for PUT /settings. */
export const settingsValidator: ValidationChain[] = [
  body("iconSet").isString().bail().isIn([...ICON_SETS]).withMessage("Unknown icon set"),
];
