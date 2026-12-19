import type { ErrorRequestHandler } from "express";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { env } from "../config/env.js";
import type { ApiError, ApiFieldError } from "../types/api.js";
import { AppError } from "../utils/AppError.js";

interface NormalizedError {
  statusCode: number;
  message: string;
  errors: ApiFieldError[];
}

interface DuplicateKeyError {
  code: number;
  keyValue?: Record<string, unknown>;
}

interface BodyParserError {
  type?: string;
  status?: number;
}

/**
 * Checks for a MongoDB duplicate-key error.
 * @param err - Unknown error.
 * @returns True when `err.code === 11000`.
 */
function isDuplicateKeyError(err: unknown): err is DuplicateKeyError {
  return typeof err === "object" && err !== null && (err as DuplicateKeyError).code === 11000;
}

/**
 * Maps any thrown value to a status, client-safe message and field errors.
 * @param err - The thrown value.
 * @returns The normalized error.
 */
function normalizeError(err: unknown): NormalizedError {
  if (err instanceof AppError) {
    return { statusCode: err.statusCode, message: err.message, errors: err.errors };
  }

  if (isDuplicateKeyError(err)) {
    const field = Object.keys(err.keyValue ?? {})[0] ?? "field";
    return {
      statusCode: 409,
      message: "Duplicate value",
      errors: [{ field, message: `${field} is already in use` }],
    };
  }

  if (err instanceof mongoose.Error.CastError) {
    return {
      statusCode: 400,
      message: "Invalid value",
      errors: [{ field: err.path, message: `Invalid ${err.path}` }],
    };
  }

  // TokenExpiredError extends JsonWebTokenError, so check it first.
  if (err instanceof jwt.TokenExpiredError) {
    return { statusCode: 401, message: "Token expired", errors: [] };
  }
  if (err instanceof jwt.JsonWebTokenError) {
    return { statusCode: 401, message: "Invalid token", errors: [] };
  }

  const bodyErr = err as BodyParserError;
  if (bodyErr?.type === "entity.parse.failed") {
    return { statusCode: 400, message: "Malformed JSON body", errors: [] };
  }
  if (bodyErr?.type === "entity.too.large") {
    return { statusCode: 413, message: "Request body too large", errors: [] };
  }

  console.error("Unhandled error:", err);
  return { statusCode: 500, message: "Internal server error", errors: [] };
}

/**
 * Centralized error handler, mounted last. The only code that writes failure responses.
 * Handles AppError, duplicate keys (409), CastError (400), JWT errors (401) and unknown errors (500).
 * `stack` is included only outside production.
 * @param err - The thrown value.
 * @param _req - Express request (unused).
 * @param res - Express response.
 * @param _next - Required by Express to identify an error handler.
 */
export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const { statusCode, message, errors } = normalizeError(err);

  const body: ApiError = { success: false, message, errors };
  if (!env.IS_PRODUCTION && err instanceof Error && err.stack) {
    body.stack = err.stack;
  }

  res.status(statusCode).json(body);
};
