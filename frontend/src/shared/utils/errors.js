import { logger } from "./logger.js";

const BY_STATUS = {
  422: "भरलेली माहिती तपासा",
  429: "खूप वेळा प्रयत्न झाला. थोड्या वेळाने पुन्हा प्रयत्न करा.",
};

/** Turns an axios error into a short Marathi message. `messages` maps a status to its own text. */
export function getErrorMessage(error, messages = {}) {
  const status = error?.response?.status;
  if (!status || [502, 504].includes(status)) return "सर्व्हरशी संपर्क होत नाही. इंटरनेट तपासा.";
  logger.error(error);
  return messages[status] ?? BY_STATUS[status] ?? "काहीतरी चुकले. पुन्हा प्रयत्न करा.";
}
