import axios from "axios";
import { env } from "./env.js";

// One axios instance for the whole app.
// The short-lived access token lives only in this module's memory. The refresh
// token is an httpOnly cookie the browser sends to /auth, so JS never sees it.
export const api = axios.create({
  baseURL: env.API_URL,
  withCredentials: true,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

let accessToken = null;
let onUnauthorized = () => {};
let refreshing = null;

export function setAccessToken(token) {
  accessToken = token;
}

/** Registered once in main.jsx, so this file doesn't import the store (no circular deps). */
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

async function requestRefresh() {
  const res = await api.post("/auth/refresh");
  accessToken = res.data.data.accessToken;
  return res.data.data.user;
}

/**
 * Gets a new access token from the refresh cookie and returns the user.
 * The server treats a reused refresh token as theft, so refreshes must never
 * overlap: one at a time in this tab, and one at a time across tabs via a lock.
 */
export function refreshSession() {
  refreshing ??= (navigator.locks ? navigator.locks.request("auth-refresh", requestRefresh) : requestRefresh())
    .finally(() => {
      refreshing = null;
    });
  return refreshing;
}

api.interceptors.request.use(async (config) => {
  // While the app is starting, wait for the session instead of collecting a needless 401.
  if (!accessToken && refreshing && !config.url.startsWith("/auth/")) await refreshing.catch(() => {});
  if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
  return config;
});

// An expired access token is refreshed once and the request is repeated.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config, response } = error;
    if (response?.status !== 401 || !config || config.retried || config.url.startsWith("/auth/")) {
      throw error;
    }
    try {
      await refreshSession();
    } catch (refreshError) {
      // Only a definite "no" ends the session; being offline does not.
      if (refreshError.response?.status === 401) onUnauthorized();
      throw error;
    }
    return api({ ...config, retried: true });
  }
);
