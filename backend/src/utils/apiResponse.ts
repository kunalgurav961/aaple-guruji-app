import type { Response } from "express";
import type { ApiSuccess } from "../types/api.js";

/**
 * Sends the standard success envelope. Controllers use only this for success output.
 * @param res - Express response.
 * @param statusCode - HTTP status (2xx).
 * @param message - Human-readable message.
 * @param data - Payload; use `{}` or `null` when there is nothing to return.
 * @returns The Express response.
 */
export function sendSuccess<T>(res: Response, statusCode: number, message: string, data: T): Response {
  const body: ApiSuccess<T> = { success: true, message, data };
  return res.status(statusCode).json(body);
}
