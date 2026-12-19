import { env } from "../../config/env.js";

/** Link that opens WhatsApp with the message typed. The user presses Send there. */
export function whatsappUrl(text, number = "") {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export const requestUrl = (text) => whatsappUrl(text, env.WHATSAPP_NUMBER);

export function openWhatsapp(url) {
  window.open(url, "_blank", "noopener,noreferrer");
}
