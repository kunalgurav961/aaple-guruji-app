import { env } from "../../config/env.js";

/** Link that opens WhatsApp with the message typed. The user presses Send there. */
export function whatsappUrl(text, number = "") {
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export const requestUrl = (text) => whatsappUrl(text, env.WHATSAPP_NUMBER);

/** Lines that tell who is asking, from the account. */
export const senderLines = (user) =>
  [["नाव", user.name], ["मोबाईल", user.mobile]].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);

export function openWhatsapp(url) {
  window.open(url, "_blank", "noopener,noreferrer");
}
