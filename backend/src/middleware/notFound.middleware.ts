import type { RequestHandler } from "express";
import { AppError } from "../utils/AppError.js";

/**
 * Catch-all for unmatched routes. Mount after all routers.
 * @throws {AppError} Always: 404 "Route not found".
 */
export const notFound: RequestHandler = () => {
  throw new AppError(404, "Route not found");
};
