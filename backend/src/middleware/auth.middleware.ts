import type { RequestHandler } from "express";
import { findUserById } from "../DAO/user.dao.js";
import { AppError } from "../utils/AppError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { verifyAccessToken } from "../utils/jwt.js";

/**
 * Requires `Authorization: Bearer <accessToken>`. Verifies the token, loads the
 * user through the DAO and attaches it to `req.user`.
 * @param req - Express request.
 * @param _res - Express response (unused).
 * @param next - Called once the user is authenticated.
 * @throws {AppError} 401 when the header is missing or the user no longer exists.
 * @throws {JsonWebTokenError | TokenExpiredError} When the token is invalid or expired (mapped to 401).
 */
export const authenticate: RequestHandler = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;
  if (!header?.startsWith("Bearer ")) {
    throw new AppError(401, "Authentication required");
  }

  const token = header.slice("Bearer ".length).trim();
  if (!token) {
    throw new AppError(401, "Authentication required");
  }

  const payload = verifyAccessToken(token);
  const user = await findUserById(payload.id);
  if (!user) {
    throw new AppError(401, "Authentication required");
  }

  req.user = user;
  next();
});

/**
 * Allows only the admin. Use after `authenticate`, which loads the user fresh from the
 * database, so taking the role away works at once.
 * @param req - Express request with `req.user`.
 * @param _res - Express response (unused).
 * @param next - Called when the user is the admin.
 * @throws {AppError} 403 for everyone else.
 */
export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (req.user?.role !== "admin") throw new AppError(403, "Admin only");
  next();
};
