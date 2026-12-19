// The traditional eight prahars, three hours each, counted from 6 in the morning.
export const PRAHARS = ["पूर्वाह्न", "मध्याह्न", "अपराह्न", "सायंकाळ", "प्रदोष", "निशिथ", "त्रियाम", "उषा"];

export const praharIndex = (hours) => Math.floor(((hours + 18) % 24) / 3);

export const hoursOf = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h + m / 60;
};

/** Degrees clockwise from the top. Noon is at the top, midnight at the bottom, sunrise on the left. */
export const angleOf = (hours) => ((hours - 12) / 24) * 360;

export function pointAt(hours, radius) {
  const rad = ((angleOf(hours) - 90) * Math.PI) / 180;
  return { x: radius * Math.cos(rad), y: radius * Math.sin(rad) };
}

export function arcPath(from, to, radius) {
  const a = pointAt(from, radius);
  const b = pointAt(to, radius);
  return `M${a.x} ${a.y} A${radius} ${radius} 0 0 1 ${b.x} ${b.y}`;
}
