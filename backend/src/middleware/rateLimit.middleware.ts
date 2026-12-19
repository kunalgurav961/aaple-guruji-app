import { rateLimit, type RateLimitRequestHandler } from "express-rate-limit";
import { AppError } from "../utils/AppError.js";

const WINDOW_MS = 15 * 60 * 1000;

/**
 * Limits requests per IP over 15 minutes.
 * @param limit - Maximum requests in the window.
 * @returns Express middleware that fails with 429.
 */
export function limitTo(limit: number): RateLimitRequestHandler {
  return rateLimit({
    windowMs: WINDOW_MS,
    limit,
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, _res, next) => next(new AppError(429, "Too many requests")),
  });
}
