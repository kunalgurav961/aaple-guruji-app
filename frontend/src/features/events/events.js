import { daysUntil, formatMonth, parseLocal, toDateInput } from "../../shared/utils/dates.js";

export const REMINDERS = [
  { value: "dayBefore", label: "आदल्या दिवशी (सायं. 6 वा.)" },
  { value: "atTime", label: "पूजेच्या वेळी" },
  { value: "custom", label: "स्वतःची वेळ" },
  { value: "none", label: "रिमाइंडर नको" },
];

/** When the reminder should ring, or null when there is none. */
export function reminderTime({ reminder, customReminder, startDate, time }) {
  if (reminder === "atTime") return parseLocal(startDate, time);
  if (reminder === "custom") return customReminder ? new Date(customReminder) : null;
  if (reminder === "dayBefore") {
    const at = parseLocal(startDate, "18:00");
    at.setDate(at.getDate() - 1);
    return at;
  }
  return null;
}

export function eventStatus({ startDate, endDate }) {
  const start = daysUntil(startDate);
  if (daysUntil(endDate || startDate) < 0) return { type: "past", label: "पूर्ण" };
  if (start <= 0) return { type: "today", label: "आजचा कार्यक्रम" };
  return { type: "future", label: `${start} दिवस बाकी` };
}

const byStart = (a, b) => `${a.startDate}${a.time}`.localeCompare(`${b.startDate}${b.time}`);

const ONGOING_MS = 3 * 60 * 60 * 1000;

/** The puja to show first: one that began up to three hours ago, or the next to come. */
export function nextEvent(events) {
  const now = new Date();
  const isCurrent = (e) =>
    parseLocal(e.startDate, e.time).getTime() + ONGOING_MS > now ||
    (e.endDate > e.startDate && eventStatus(e).type !== "past");
  return events.filter(isCurrent).sort(byStart)[0];
}

function sums(events) {
  const total = events.reduce((n, e) => n + (e.dakshina || 0), 0);
  const pending = events.reduce((n, e) => n + (e.pending ? e.dakshina || 0 : 0), 0);
  const given = events.reduce((n, e) => n + (e.helpersPaid || 0), 0);
  const received = total - pending;
  // Below zero when the helpers were paid before the dakshina came in.
  return { count: events.length, total, pending, received, given, inHand: received - given };
}

/** Months with their entries: this month and later first, then past months, latest first. */
export function groupByMonth(events) {
  const groups = Map.groupBy
    ? Map.groupBy(events, (e) => e.startDate.slice(0, 7))
    : events.reduce((m, e) => m.set(e.startDate.slice(0, 7), [...(m.get(e.startDate.slice(0, 7)) ?? []), e]), new Map());
  const now = toDateInput(new Date()).slice(0, 7);
  return [...groups]
    .sort(([a], [b]) => {
      const aPast = a < now;
      const bPast = b < now;
      if (aPast !== bPast) return aPast ? 1 : -1;
      return aPast ? b.localeCompare(a) : a.localeCompare(b);
    })
    .map(([key, list]) => ({ key, label: formatMonth(`${key}-01`), events: list.sort(byStart), ...sums(list) }));
}

export function buildReport(events, year) {
  const inYear = events.filter((e) => e.startDate.startsWith(year));
  return {
    ...sums(inYear),
    months: groupByMonth(inYear).sort((a, b) => a.key.localeCompare(b.key)),
    pendingEvents: inYear.filter((e) => e.pending).sort(byStart),
  };
}
