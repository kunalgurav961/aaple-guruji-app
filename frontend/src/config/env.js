// Single place where import.meta.env is read. Every other file imports from here.
// Reminder: VITE_* values are compiled into the public bundle. No secrets here.

const API_URL = import.meta.env.VITE_API_URL || "/api/v1";

// In production, refuse to talk to the API over plain http (except localhost),
// because cookies and credentials would travel unencrypted.
const isLocal = /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/|$)/.test(API_URL);
if (import.meta.env.PROD && API_URL.startsWith("http://") && !isLocal) {
  throw new Error("VITE_API_URL must use https:// in production.");
}

export const env = Object.freeze({
  API_URL,
  APP_NAME: import.meta.env.VITE_APP_NAME || "आपले गुरुजी",
  WHATSAPP_NUMBER: (import.meta.env.VITE_WHATSAPP_NUMBER || "919112212165").replace(/\D/g, ""),
  SAMPLE_KUNDALI_URL: import.meta.env.VITE_SAMPLE_KUNDALI_URL || "",
  IS_DEV: import.meta.env.DEV,
  IS_PROD: import.meta.env.PROD,
});
