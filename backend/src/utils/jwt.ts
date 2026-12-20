import { createHash, randomUUID } from "node:crypto";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import type { RefreshPayload, TokenPayload } from "../types/user.js";

const ALGORITHM = "HS256";
const DAY_SECONDS = 24 * 60 * 60;
export const ACCESS_TOKEN_SECONDS = 15 * 60;
/** People who open the app at least once in this time stay logged in. */
export const REFRESH_TOKEN_SECONDS = 180 * DAY_SECONDS;

/**
 * Signs a 15-minute access token.
 * @param payload - `{ id }` claim.
 * @returns Signed JWT.
 */
export function signAccessToken({ id }: TokenPayload): string {
  return jwt.sign({ id }, env.ACCESS_TOKEN_SECRET, { algorithm: ALGORITHM, expiresIn: ACCESS_TOKEN_SECONDS });
}

/**
 * Signs a refresh token with a separate secret. `jwtid` makes every token different,
 * even two made in the same second.
 * @param payload - `{ id, sid }` claims.
 * @returns Signed JWT.
 */
export function signRefreshToken({ id, sid }: RefreshPayload): string {
  return jwt.sign({ id, sid }, env.REFRESH_TOKEN_SECRET, {
    algorithm: ALGORITHM,
    expiresIn: REFRESH_TOKEN_SECONDS,
    jwtid: randomUUID(),
  });
}

/**
 * Verifies a token and checks that the claims are strings.
 * @param token - JWT string.
 * @param secret - Secret used to sign it.
 * @param claims - Claims that must be present.
 * @returns The claims.
 * @throws {jwt.JsonWebTokenError | jwt.TokenExpiredError} When invalid, malformed or expired.
 */
function verifyToken<K extends string>(token: string, secret: string, claims: readonly K[]): Record<K, string> {
  const decoded = jwt.verify(token, secret, { algorithms: [ALGORITHM] });
  if (typeof decoded !== "object" || claims.some((c) => typeof decoded[c] !== "string")) {
    throw new jwt.JsonWebTokenError("Invalid token payload");
  }
  return Object.fromEntries(claims.map((c) => [c, decoded[c]])) as Record<K, string>;
}

/** Verifies an access token. */
export const verifyAccessToken = (token: string): TokenPayload => verifyToken(token, env.ACCESS_TOKEN_SECRET, ["id"]);

/** Verifies a refresh token. */
export const verifyRefreshToken = (token: string): RefreshPayload =>
  verifyToken(token, env.REFRESH_TOKEN_SECRET, ["id", "sid"]);

/**
 * Hashes a refresh token for storage, so a database leak doesn't expose usable tokens.
 * @param token - Raw refresh token.
 * @returns Hex SHA-256 digest.
 */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}
