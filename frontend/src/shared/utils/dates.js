// Dates are kept as "YYYY-MM-DD" and times as "HH:mm", always in the device's own time zone.
const LOCALE = "mr-IN-u-nu-latn";

export const toDateInput = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const parseLocal = (date, time = "00:00") => new Date(`${date}T${time || "00:00"}`);

const fmt = (options) => {
  const f = new Intl.DateTimeFormat(LOCALE, options);
  return (value) => f.format(typeof value === "string" ? parseLocal(value) : value);
};

export const formatDate = fmt({ day: "numeric", month: "short", year: "numeric" });
export const formatDay = fmt({ weekday: "long", day: "numeric", month: "long" });
export const formatDayNumber = fmt({ day: "numeric" });
export const formatWeekday = fmt({ weekday: "short" });
export const formatMonth = fmt({ month: "long", year: "numeric" });
const timeFormat = fmt({ hour: "numeric", minute: "2-digit", hour12: true });
export const formatTime = (time) => (time ? timeFormat(parseLocal("2000-01-01", time)) : "");
export const formatDateTime = fmt({ day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true });

/** Whole days from today to `date`; negative when past. */
export function daysUntil(date) {
  const today = parseLocal(toDateInput(new Date()));
  return Math.round((parseLocal(date) - today) / 86_400_000);
}

export const formatRupees = (n) => `${n < 0 ? "-" : ""}₹${Math.abs(Number(n || 0)).toLocaleString("en-IN")}`;
