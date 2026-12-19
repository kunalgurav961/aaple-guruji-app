import { api, refreshSession, setAccessToken } from "../../../config/api.js";

// API layer: only HTTP calls. No state, no toasts, no navigation.

function startSession(res) {
  setAccessToken(res.data.data.accessToken);
  return res.data.data.user;
}

export async function loginApi({ email, password }) {
  return startSession(await api.post("/auth/login", { email, password }));
}

export async function registerApi({ name, email, password }) {
  return startSession(await api.post("/auth/register", { name, email, password }));
}

export function restoreSessionApi() {
  return refreshSession();
}

export async function logoutApi() {
  await api.post("/auth/logout");
  setAccessToken(null);
}
