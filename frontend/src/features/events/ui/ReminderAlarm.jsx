import { useEffect, useRef, useState } from "react";
import { canNotify } from "../api/reminderApi.js";
import { setPush } from "../eventActions.js";
import { reminderTime } from "../events.js";
import { markSeen, wasSeen } from "../reminderStatus.js";
import { useRecords } from "../../../shared/data/localStore.js";
import Modal from "../../../shared/ui/components/Modal.jsx";
import { formatDay, formatTime } from "../../../shared/utils/dates.js";
import { logger } from "../../../shared/utils/logger.js";

const CHECK_MS = 10_000;
const LATE_MS = 12 * 60 * 60 * 1000; // a reminder missed while the app was closed is still shown this long
const MAX_PUSHES = 20;

/** Two strokes of a small bell. Silent if the browser has not allowed sound yet. */
function ringBell() {
  navigator.vibrate?.([300, 150, 300]);
  const audio = new AudioContext();
  for (const start of [0, 0.9]) {
    for (const [pitch, loudness] of [[880, 0.3], [1760, 0.12], [2637, 0.06]]) {
      const tone = audio.createOscillator();
      const volume = audio.createGain();
      tone.frequency.value = pitch;
      volume.gain.setValueAtTime(loudness, audio.currentTime + start);
      volume.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + start + 1.6);
      tone.connect(volume).connect(audio.destination);
      tone.start(audio.currentTime + start);
      tone.stop(audio.currentTime + start + 1.7);
    }
  }
  setTimeout(() => audio.close(), 3000);
}

/**
 * Shows reminders inside the open app, so they work even where notifications do not.
 * Also makes sure the server knows this phone's coming reminders, e.g. entries made on another phone.
 */
const ReminderAlarm = () => {
  const events = useRecords("event");
  const [due, setDue] = useState(null);
  const pushed = useRef(new Set());

  useEffect(() => {
    const check = () => {
      if (document.hidden) return;
      const now = Date.now();
      const next = events.find((e) => {
        const at = reminderTime(e);
        return at && at <= now && at > now - LATE_MS && !wasSeen(e.id, at);
      });
      if (!next) return;
      markSeen(next.id, reminderTime(next));
      setDue(next);
      try {
        ringBell();
      } catch (e) {
        logger.warn("bell", e);
      }
    };
    if (due) return undefined; // one at a time
    const first = setTimeout(check, 500);
    const timer = setInterval(check, CHECK_MS);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [events, due]);

  useEffect(() => {
    if (!canNotify()) return;
    const coming = events
      .map((event) => ({ event, at: reminderTime(event) }))
      .filter(({ at }) => at > new Date())
      .sort((a, b) => a.at - b.at)
      .slice(0, MAX_PUSHES);
    for (const { event, at } of coming) {
      const key = `${event.id} ${at.getTime()} ${event.updatedAt}`;
      if (pushed.current.has(key)) continue;
      pushed.current.add(key);
      setPush(event.id, event).catch((e) => logger.warn("reminder", e));
    }
  }, [events]);

  if (!due) return null;
  return (
    <Modal title="रिमाइंडर" onClose={() => setDue(null)}>
      <p className="font-display text-2xl leading-relaxed font-semibold">{due.title}</p>
      <p>{formatDay(due.startDate)}, {formatTime(due.time)}</p>
      <p className="text-ash">{due.yajman}</p>
      <button type="button" onClick={() => setDue(null)} className="btn-primary mt-5 w-full">ठीक आहे</button>
    </Modal>
  );
};

export default ReminderAlarm;
