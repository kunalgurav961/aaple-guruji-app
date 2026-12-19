import type { ApiFieldError } from "../types/api.js";

/** An expected, client-facing error. Rendered by the error middleware. */
export class AppError extends Error {
  public readonly statusCode: number;
  public readonly errors: ApiFieldError[];
  public readonly isOperational: boolean;

  /**
   * @param statusCode - HTTP status to send.
   * @param message - Client-safe message.
   * @param errors - Optional field-level errors.
   */
  constructor(statusCode: number, message: string, errors: ApiFieldError[] = []) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
    Error.captureStackTrace?.(this, this.constructor);
  }
}
