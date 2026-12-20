import { createHash, randomBytes } from "node:crypto";
import { env } from "../config/env.js";
import type { GoogleProfile } from "../types/user.js";

const AUTH_URL = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL = "https://oauth2.googleapis.com/token";
const ISSUERS = ["https://accounts.google.com", "accounts.google.com"];

export const googleIsSetUp = Boolean(env.GOOGLE_CLIENT_ID && env.GOOGLE_CLIENT_SECRET);
const redirectUri = `${env.APP_URL}/api/v1/auth/google/callback`;

/** Secrets of one login attempt. They wait in a cookie until Google sends the person back. */
export interface LoginAttempt {
  state: string;
  verifier: string;
}

export const newAttempt = (): LoginAttempt => ({
  state: randomBytes(24).toString("base64url"),
  verifier: randomBytes(48).toString("base64url"),
});

/**
 * Builds the address of Google's account chooser (authorization code flow with PKCE).
 * @param attempt - Secrets of this attempt.
 * @returns URL to send the browser to.
 */
export function googleLoginUrl({ state, verifier }: LoginAttempt): string {
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    state,
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return `${AUTH_URL}?${params}`;
}

/**
 * Exchanges the one-time code for the person's verified name and email.
 * The ID token comes straight from Google over TLS, so its claims are checked but its
 * signature need not be (OpenID Connect Core, 3.1.3.7).
 * @param code - Code from the callback address.
 * @param verifier - PKCE verifier of the same attempt.
 * @returns The profile.
 * @throws {Error} When Google refuses the code or the claims don't fit.
 */
export async function fetchGoogleProfile(code: string, verifier: string): Promise<GoogleProfile> {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
      code_verifier: verifier,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const body = (await res.json()) as { id_token?: string; error?: string };
  if (!res.ok || !body.id_token) throw new Error(`Google token exchange failed: ${res.status} ${body.error ?? ""}`);

  const claims = JSON.parse(Buffer.from(body.id_token.split(".")[1] ?? "", "base64url").toString()) as Record<string, unknown>;
  const { iss, aud, exp, sub, email, email_verified: verified, name } = claims;
  if (
    !ISSUERS.includes(String(iss)) || aud !== env.GOOGLE_CLIENT_ID || Number(exp) * 1000 < Date.now() ||
    typeof sub !== "string" || typeof email !== "string" || verified !== true
  ) {
    throw new Error("Google ID token has unexpected claims");
  }
  const address = email.toLowerCase();
  return { googleId: sub, email: address, name: (typeof name === "string" && name.trim() ? name.trim() : address).slice(0, 80) };
}
