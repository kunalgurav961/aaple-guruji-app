import { createHash, timingSafeEqual } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { TokenPair, TokenPayload } from "../types/user.js";

const ALGORITHM = "HS256";
export const ACCESS_TOKEN_EXPIRES_IN = "15m";
export const REFRESH_TOKEN_EXPIRES_IN = "7d";
export const REFRESH_TOKEN_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Signs a 15-minute access token.
 * @param payload - `{ id, email }` claims.
 * @returns Signed JWT.
 */
export function signAccessToken(payload: TokenPayload): string {
  return jwt.sign({ id: payload.id, email: payload.email }, env.ACCESS_TOKEN_SECRET, {
    algorithm: ALGORITHM,
    expiresIn: ACCESS_TOKEN_EXPIRES_IN,
  });
}

/**
 * Signs a 7-day refresh token with a separate secret.
 * @param payload - `{ id, email }` claims.
 * @returns Signed JWT.
 */
export function signRefreshToken(payload: TokenPayload): string {
  return jwt.sign({ id: payload.id, email: payload.email }, env.REFRESH_TOKEN_SECRET, {
    algorithm: ALGORITHM,
    expiresIn: REFRESH_TOKEN_EXPIRES_IN,
  });
}

/**
 * Issues a fresh access + refresh token pair.
 * @param payload - `{ id, email }` claims.
 * @returns The token pair.
 */
export function generateTokenPair(payload: TokenPayload): TokenPair {
  return { accessToken: signAccessToken(payload), refreshToken: signRefreshToken(payload) };
}

/**
 * Verifies a token and checks the payload shape.
 * @param token - JWT string.
 * @param secret - Secret used to sign it.
 * @returns The `{ id, email }` payload.
 * @throws {jwt.TokenExpiredError} When the token has expired.
 * @throws {jwt.JsonWebTokenError} When the token is invalid or malformed.
 */
function verifyToken(token: string, secret: string): TokenPayload {
  const decoded = jwt.verify(token, secret, { algorithms: [ALGORITHM] });
  if (
    typeof decoded !== "object" ||
    typeof decoded.id !== "string" ||
    typeof decoded.email !== "string"
  ) {
    throw new jwt.JsonWebTokenError("Invalid token payload");
  }
  return { id: decoded.id, email: decoded.email };
}

/**
 * Verifies an access token.
 * @param token - Bearer token.
 * @returns The token payload.
 * @throws {jwt.JsonWebTokenError | jwt.TokenExpiredError} When invalid or expired.
 */
export function verifyAccessToken(token: string): TokenPayload {
  return verifyToken(token, env.ACCESS_TOKEN_SECRET);
}

/**
 * Verifies a refresh token.
 * @param token - Refresh token from the cookie.
 * @returns The token payload.
 * @throws {jwt.JsonWebTokenError | jwt.TokenExpiredError} When invalid or expired.
 */
export function verifyRefreshToken(token: string): TokenPayload {
  return verifyToken(token, env.REFRESH_TOKEN_SECRET);
}

/**
 * Hashes a refresh token for storage, so a database leak doesn't expose usable tokens.
 * @param token - Raw refresh token.
 * @returns Hex SHA-256 digest.
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/**
 * Constant-time check that a raw token matches a stored hash.
 * @param token - Raw refresh token from the cookie.
 * @param storedHash - Hash persisted on the user.
 * @returns True on an exact match.
 */
export function tokenMatchesHash(token: string, storedHash: string): boolean {
  const a = Buffer.from(hashToken(token), "hex");
  const b = Buffer.from(storedHash, "hex");
  return a.length === b.length && timingSafeEqual(a, b);
}
