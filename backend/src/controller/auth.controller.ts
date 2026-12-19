import bcrypt from "bcryptjs";
import type { CookieOptions, Request, Response } from "express";
import { matchedData } from "express-validator";
import { env } from "../config/env.js";
import {
  clearRefreshToken,
  createUser,
  findUserByEmail,
  findUserByIdWithRefreshToken,
  updateRefreshToken,
} from "../DAO/user.dao.js";
import type { LoginInput, PublicUser, RegisterInput, UserDocument } from "../types/user.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import {
  REFRESH_TOKEN_MAX_AGE_MS,
  generateTokenPair,
  hashToken,
  tokenMatchesHash,
  verifyRefreshToken,
} from "../utils/jwt.js";

const REFRESH_COOKIE_NAME = "refreshToken";
const INVALID_CREDENTIALS = "Invalid credentials";

/** Cookie settings shared by set and clear, so the browser matches the same cookie. */
const refreshCookieBase: CookieOptions = {
  httpOnly: true,
  secure: env.IS_PRODUCTION,
  sameSite: "strict",
  path: "/api/v1/auth",
};

/**
 * A real bcrypt hash used when the email doesn't exist, so login takes the same
 * time either way and response timing can't reveal which emails are registered.
 */
const DUMMY_PASSWORD_HASH = bcrypt.hashSync("dummy-password-for-timing", 10);

/**
 * Maps a user document to the fields safe to return. Never includes password or refresh token.
 * @param user - User document.
 * @returns The public user.
 */
function toPublicUser(user: UserDocument): PublicUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * Issues a new token pair, persists the refresh-token hash and sets the cookie.
 * @param res - Express response (cookie is set on it).
 * @param user - Authenticated user.
 * @returns The new access token.
 */
async function startSession(res: Response, user: UserDocument): Promise<string> {
  const id = user._id.toString();
  const { accessToken, refreshToken } = generateTokenPair({ id, email: user.email });
  await updateRefreshToken(id, hashToken(refreshToken));
  res.cookie(REFRESH_COOKIE_NAME, refreshToken, {
    ...refreshCookieBase,
    maxAge: REFRESH_TOKEN_MAX_AGE_MS,
  });
  return accessToken;
}

/**
 * Removes the refresh-token cookie using the same path it was set with.
 * @param res - Express response.
 */
function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE_NAME, refreshCookieBase);
}

/**
 * Reads the refresh token from the request cookies.
 * @param req - Express request.
 * @returns The token, or undefined when absent.
 */
function readRefreshCookie(req: Request): string | undefined {
  const value: unknown = req.cookies?.[REFRESH_COOKIE_NAME];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/**
 * POST /api/v1/auth/register. Creates a user and starts a session.
 * @param req - Body validated by `registerValidator`.
 * @param res - 201 with `{ user, accessToken }`; refresh token set as an httpOnly cookie.
 * @throws {MongoServerError} 11000 when the email is taken (mapped to 409).
 */
export const register = asyncHandler(async (req: Request, res: Response) => {
  const { name, email, password } = matchedData<RegisterInput>(req, { locations: ["body"] });
  const user = await createUser({ name, email, password });
  const accessToken = await startSession(res, user);
  sendSuccess(res, 201, "Registration successful", { user: toPublicUser(user), accessToken });
});

/**
 * POST /api/v1/auth/login. Verifies credentials and starts a session.
 * @param req - Body validated by `loginValidator`.
 * @param res - 200 with `{ user, accessToken }`; refresh token set as an httpOnly cookie.
 * @throws {AppError} 401 "Invalid credentials" for an unknown email or wrong password.
 */
export const login = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = matchedData<LoginInput>(req, { locations: ["body"] });
  const user = await findUserByEmail(email);

  if (!user) {
    await bcrypt.compare(password, DUMMY_PASSWORD_HASH);
    throw new AppError(401, INVALID_CREDENTIALS);
  }
  if (!(await user.comparePassword(password))) {
    throw new AppError(401, INVALID_CREDENTIALS);
  }

  const accessToken = await startSession(res, user);
  sendSuccess(res, 200, "Login successful", { user: toPublicUser(user), accessToken });
});

/**
 * POST /api/v1/auth/refresh. Rotates both tokens when the cookie matches the stored token.
 * A valid-but-unknown token means it was already rotated (possible theft), so the
 * session is revoked entirely.
 * @param req - Must carry the refresh-token cookie.
 * @param res - 200 with `{ user, accessToken }`; a new refresh cookie is set.
 * @throws {AppError} 401 when the cookie is missing, revoked or reused.
 * @throws {JsonWebTokenError | TokenExpiredError} When the token is invalid or expired (mapped to 401).
 */
export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = readRefreshCookie(req);
  if (!token) {
    throw new AppError(401, "Refresh token missing");
  }

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch (err) {
    clearRefreshCookie(res);
    throw err;
  }

  const user = await findUserByIdWithRefreshToken(payload.id);
  if (!user || !user.refreshToken) {
    clearRefreshCookie(res);
    throw new AppError(401, "Invalid refresh token");
  }

  if (!tokenMatchesHash(token, user.refreshToken)) {
    await clearRefreshToken(payload.id);
    clearRefreshCookie(res);
    throw new AppError(401, "Invalid refresh token");
  }

  const accessToken = await startSession(res, user);
  sendSuccess(res, 200, "Token refreshed", { user: toPublicUser(user), accessToken });
});

/**
 * POST /api/v1/auth/logout. Invalidates the stored refresh token and clears the cookie.
 * Idempotent: succeeds even when there is no valid session.
 * @param req - May carry the refresh-token cookie.
 * @param res - 200 with `data: null`.
 */
export const logout = asyncHandler(async (req: Request, res: Response) => {
  const token = readRefreshCookie(req);
  if (token) {
    try {
      const { id } = verifyRefreshToken(token);
      await clearRefreshToken(id);
    } catch {
      // Invalid or expired token: nothing stored to revoke.
    }
  }
  clearRefreshCookie(res);
  sendSuccess(res, 200, "Logout successful", null);
});

/**
 * GET /api/v1/auth/me. Returns the authenticated user.
 * @param req - `req.user` is set by the `authenticate` middleware.
 * @param res - 200 with `{ user }`.
 * @throws {AppError} 401 when called without the auth middleware.
 */
export const me = asyncHandler(async (req: Request, res: Response) => {
  if (!req.user) {
    throw new AppError(401, "Authentication required");
  }
  sendSuccess(res, 200, "Profile fetched", { user: toPublicUser(req.user) });
});
