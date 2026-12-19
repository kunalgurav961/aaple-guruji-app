import type { RequestHandler } from "express";
import { validationResult } from "express-validator";
import type { ApiFieldError } from "../types/api.js";
import { AppError } from "../utils/AppError.js";

/**
 * Turns express-validator results into a 422 AppError with `{ field, message }` errors.
 * Place after a validator chain in a route definition.
 * @param req - Express request (validated by the preceding chain).
 * @param _res - Express response (unused).
 * @param next - Called when validation passed.
 * @throws {AppError} 422 "Validation failed" with field errors.
 */
export const validate: RequestHandler = (req, _res, next) => {
  const result = validationResult(req);
  if (result.isEmpty()) {
    next();
    return;
  }

  const seen = new Set<string>();
  const fieldErrors: ApiFieldError[] = [];
  for (const err of result.array()) {
    const field = err.type === "field" ? err.path : err.type;
    // One message per field keeps responses short and predictable.
    if (seen.has(field)) continue;
    seen.add(field);
    fieldErrors.push({ field, message: String(err.msg) });
  }

  throw new AppError(422, "Validation failed", fieldErrors);
};
