import { api, refreshSession, setAccessToken } from "../../../config/api.js";
import { env } from "../../../config/env.js";

// API layer: only HTTP calls. No state, no toasts, no navigation.

/** Google's own page opens from here, so this is a page address and not an axios call. */
export const GOOGLE_LOGIN_URL = `${env.API_URL}/auth/google`;

export function restoreSessionApi() {
  return refreshSession();
}

export async function saveProfileApi(profile) {
  return (await api.put("/auth/profile", profile)).data.data.user;
}

export async function logoutApi() {
  await api.post("/auth/logout");
  setAccessToken(null);
}
