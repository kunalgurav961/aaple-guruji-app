import { toast } from "react-toastify";
import { newId, removeRecord, saveRecord } from "../../shared/data/localStore.js";
import { formatDay, formatTime } from "../../shared/utils/dates.js";
import { logger } from "../../shared/utils/logger.js";
import { cancelReminder, scheduleReminder } from "./api/reminderApi.js";
import { reminderTime } from "./events.js";
import { markSeen, setReminderStatus } from "./reminderStatus.js";

/** Asks the server to ring this phone for an entry. Throws an Error with a Marathi message. */
export async function setPush(id, event) {
  const fireAt = reminderTime(event);
  await scheduleReminder({
    itemId: id,
    title: event.title,
    body: [formatDay(event.startDate), formatTime(event.time), event.yajman].filter(Boolean).join(", "),
    fireAt,
  });
  setReminderStatus(id, fireAt);
}

export async function updateReminder(id, event) {
  const fireAt = reminderTime(event);
  setReminderStatus(id, null);
  if (!fireAt || fireAt <= new Date()) {
    await cancelReminder(id).catch((e) => logger.warn("cancel reminder", e));
    if (!fireAt) return;
    markSeen(id, fireAt);
    toast.info("रिमाइंडरची वेळ होऊन गेली आहे, म्हणून रिमाइंडर लावले नाही.");
    return;
  }
  try {
    await setPush(id, event);
  } catch (error) {
    logger.warn("reminder", error.cause ?? error);
    toast.warn(`रिमाइंडर फक्त ॲप उघडे असताना वाजेल. ${error.message}`, { autoClose: 12000 });
  }
}

/** Saves an entry on the device and sets its reminder. Returns false if it couldn't be saved. */
export function saveEvent(id, event) {
  const recordId = id ?? newId();
  if (!saveRecord("event", recordId, event)) {
    toast.error("फोनमध्ये जागा नाही. नोंद जतन झाली नाही.");
    return false;
  }
  toast.success("नोंद जतन झाली");
  updateReminder(recordId, event);
  return true;
}

export function deleteEvent(id) {
  removeRecord(id);
  setReminderStatus(id, null);
  cancelReminder(id).catch((e) => logger.warn("cancel reminder", e));
}
