import type { CookieOptions, Request, Response } from "express";
import { matchedData } from "express-validator";
import { env } from "../config/env.js";
import { createSession, deleteSession, rotateSession } from "../DAO/session.dao.js";
import { findOrCreateGoogleUser, findUserById, updateProfile } from "../DAO/user.dao.js";
import { fetchGoogleProfile, googleIsSetUp, googleLoginUrl, newAttempt } from "../services/google.service.js";
import type { ProfileInput, PublicUser, UserDocument } from "../types/user.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { REFRESH_TOKEN_SECONDS, hashToken, signAccessToken, signRefreshToken, verifyRefreshToken } from "../utils/jwt.js";

const REFRESH_COOKIE = "refreshToken";
const ATTEMPT_COOKIE = "googleLogin";
const ATTEMPT_MS = 10 * 60 * 1000;

/** Shared by set and clear, so the browser matches the same cookie. */
const refreshCookie: CookieOptions = {
  httpOnly: true,
  secure: env.IS_PRODUCTION,
  sameSite: "strict",
  path: "/api/v1/auth",
};
/** "lax", because the browser must send it when Google's page leads back to us. */
const attemptCookie: CookieOptions = { ...refreshCookie, sameSite: "lax", path: "/api/v1/auth/google" };

/**
 * Maps a user document to the fields safe to return.
 * @param user - User document.
 * @returns The public user.
 */
export function toPublicUser(user: UserDocument): PublicUser {
  const { name, email, role, mobile, city, areas, experience, pujas, createdAt } = user;
  return {
    id: user._id.toString(), name, email, role: role ?? null, mobile, city, areas,
    experience: experience ?? null, pujas: [...pujas], createdAt,
  };
}

const sessionEnd = (): Date => new Date(Date.now() + REFRESH_TOKEN_SECONDS * 1000);

function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE, token, { ...refreshCookie, maxAge: REFRESH_TOKEN_SECONDS * 1000 });
}

function readCookie(req: Request, name: string): string | undefined {
  const value: unknown = req.cookies?.[name];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}

/**
 * GET /api/v1/auth/google. Sends the browser to Google's account chooser.
 * @param _req - Unused.
 * @param res - 302 to Google, or back to the app when Google login is not set up.
 */
export const startGoogleLogin = (_req: Request, res: Response): void => {
  if (!googleIsSetUp) {
    res.redirect(`${env.APP_URL}/login?error=setup`);
    return;
  }
  const attempt = newAttempt();
  res.cookie(ATTEMPT_COOKIE, `${attempt.state}.${attempt.verifier}`, { ...attemptCookie, maxAge: ATTEMPT_MS });
  res.redirect(googleLoginUrl(attempt));
};

/**
 * GET /api/v1/auth/google/callback. Google sends the person back here with a one-time code.
 * Always ends in the app, never on an error page.
 * @param req - Query `code` and `state`, and the attempt cookie.
 * @param res - 302 to the app; on success the refresh cookie is set.
 */
export const finishGoogleLogin = asyncHandler(async (req: Request, res: Response) => {
  const [state, verifier] = readCookie(req, ATTEMPT_COOKIE)?.split(".") ?? [];
  res.clearCookie(ATTEMPT_COOKIE, attemptCookie);
  const back = (query: string) => res.redirect(`${env.APP_URL}/login?${query}`);
  const { code } = req.query;

  if (req.query.error) return back("error=cancelled");
  // The state proves that this browser started the login, not a link from someone else.
  if (!state || !verifier || req.query.state !== state || typeof code !== "string") return back("error=failed");

  try {
    const user = await findOrCreateGoogleUser(await fetchGoogleProfile(code, verifier));
    const id = user._id.toString();
    let token = "";
    await createSession(id, (sid) => hashToken((token = signRefreshToken({ id, sid }))), sessionEnd());
    setRefreshCookie(res, token);
    back("done=1");
  } catch (err) {
    console.error("Google login failed:", err);
    back("error=failed");
  }
});

/**
 * POST /api/v1/auth/refresh. Gives a new access token and replaces the refresh token.
 * An older token than the last two may have been stolen, so it ends that session.
 * @param req - Must carry the refresh-token cookie.
 * @param res - 200 with `{ user, accessToken }`; a new refresh cookie is set.
 * @throws {AppError} 401 when the cookie is missing, revoked or too old.
 */
export const refresh = asyncHandler(async (req: Request, res: Response) => {
  const token = readCookie(req, REFRESH_COOKIE);
  if (!token) throw new AppError(401, "Refresh token missing");

  let payload;
  try {
    payload = verifyRefreshToken(token);
  } catch (err) {
    res.clearCookie(REFRESH_COOKIE, refreshCookie);
    throw err;
  }

  const user = await findUserById(payload.id);
  const next = signRefreshToken(payload);
  if (!user || !(await rotateSession(payload.sid, hashToken(token), hashToken(next), sessionEnd()))) {
    await deleteSession(payload.sid);
    res.clearCookie(REFRESH_COOKIE, refreshCookie);
    throw new AppError(401, "Session ended");
  }
  setRefreshCookie(res, next);
  sendSuccess(res, 200, "Token refreshed", {
    user: toPublicUser(user),
    accessToken: signAccessToken({ id: payload.id }),
  });
});

/**
 * POST /api/v1/auth/logout. Ends this device's session. Succeeds even without one.
 * @param req - May carry the refresh-token cookie.
 * @param res - 200 with `data: null`.
 */
export const logout = asyncHandler(async (req: Request, res: Response) => {
  const token = readCookie(req, REFRESH_COOKIE);
  if (token) {
    let sid: string | undefined;
    try {
      sid = verifyRefreshToken(token).sid;
    } catch {
      // Invalid or expired token: there is no session to end.
    }
    if (sid) await deleteSession(sid);
  }
  res.clearCookie(REFRESH_COOKIE, refreshCookie);
  sendSuccess(res, 200, "Logout successful", null);
});

/**
 * PUT /api/v1/auth/profile. Finishes sign-up, or changes the details later.
 * The role can be chosen only once.
 * @param req - Body validated by `profileValidator`.
 * @param res - 200 with `{ user }`.
 */
export const putProfile = asyncHandler(async (req: Request, res: Response) => {
  const current = req.user!;
  const { role: wanted, name, mobile, ...guruji } = matchedData<ProfileInput>(req, { locations: ["body"] });
  const role = current.role ?? wanted;
  const user = await updateProfile(current._id.toString(), {
    name,
    mobile,
    ...(current.role ? {} : { role: wanted }),
    ...(role === "yajman" ? {} : guruji),
  });
  if (!user) throw new AppError(404, "Account not found");
  sendSuccess(res, 200, "Profile saved", { user: toPublicUser(user) });
});
