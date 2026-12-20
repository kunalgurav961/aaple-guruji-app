import { chosenItems, contactOf } from "./sahitya.js";

// Draws a साहित्य list as pictures in the night theme, whichever theme the app is showing.
// It carries the guruji's own details, or ours when they left both empty. Never the logo.
const W = 1080;
const MAX_H = 1528; // A4 proportion
const MIN_H = 1080;
const SCALE = 1.5;
const EDGE = 68; // content inset
const GAP = 16;
const BOTTOM = 112; // room for the page note and frame
const LINE = 46;
const QTY_ROW = 64;

const SERVICES = "अभिषेक, गृहप्रवेश, वास्तुशांती, सत्यनारायण, नवग्रह जप व हवन तसेच सर्व प्रकारचे धार्मिक विधी व संस्कार विधिपूर्वक करून मिळतील.";
const SERVICE_LINE = 45;

const DISPLAY = '"Anek Devanagari Variable", "Mukta", sans-serif';
const BODY = '"Mukta", sans-serif';
const FONT = {
  title: `600 34px ${DISPLAY}`,
  puja: `700 62px ${DISPLAY}`,
  pujaSmall: `600 40px ${DISPLAY}`,
  item: `600 35px ${BODY}`,
  qty: `700 31px ${BODY}`,
  number: `700 28px ${BODY}`,
  small: `400 28px ${BODY}`,
  services: `600 30px ${BODY}`,
  guruji: `600 40px ${DISPLAY}`,
};
const INK = "#f6f1e4";
const ASH = "#b5bbdb";
const ACCENT = "#f9ca6b";
const SHADE = "rgb(2 4 16 / 0.75)";

/** Cuts between whole Devanagari letters, never between a letter and its matra. */
function letters(text) {
  return Intl.Segmenter ? Array.from(new Intl.Segmenter("mr").segment(text), (s) => s.segment) : Array.from(text);
}

function wrap(ctx, font, text, width) {
  ctx.font = font;
  const fits = (t) => ctx.measureText(t).width <= width;
  const lines = [];
  let line = "";
  for (const word of text.trim().split(/\s+/)) {
    const joined = line ? `${line} ${word}` : word;
    if (fits(joined)) { line = joined; continue; }
    if (line) lines.push(line);
    line = "";
    for (const letter of letters(word)) {
      if (line && !fits(line + letter)) { lines.push(line); line = ""; }
      line += letter;
    }
  }
  if (line) lines.push(line);
  return lines;
}

/** Same number of lines as wrap(), but of nearly equal length, so a centred block has no short last line. */
function wrapEven(ctx, font, text, width) {
  const count = wrap(ctx, font, text, width).length;
  let low = width / 2;
  let high = width;
  while (high - low > 4) {
    const mid = (low + high) / 2;
    if (wrap(ctx, font, text, mid).length > count) low = mid;
    else high = mid;
  }
  return wrap(ctx, font, text, high);
}

function write(ctx, text, x, y, font, color, align = "left") {
  Object.assign(ctx, { font, fillStyle: color, textAlign: align, textBaseline: "middle" });
  ctx.fillText(text, x, y);
}

function ramp(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(([at, color]) => g.addColorStop(at, color));
  return g;
}

function box(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function withShadow(ctx, blur, dy, draw) {
  ctx.save();
  Object.assign(ctx, { shadowColor: SHADE, shadowBlur: blur * SCALE, shadowOffsetY: dy * SCALE });
  draw();
  ctx.restore();
}

/** Raised block, lit from above. */
function slab(ctx, x, y, w, h, r) {
  withShadow(ctx, 22, 11, () => {
    ctx.fillStyle = ramp(ctx, x, y, x + w * 0.2, y + h, [[0, "#2b3362"], [0.5, "#1c2245"], [1, "#151a36"]]);
    box(ctx, x, y, w, h, r);
    ctx.fill();
  });
  ctx.strokeStyle = ramp(ctx, 0, y, 0, y + h, [[0, "rgb(196 206 255 / 0.5)"], [0.35, "rgb(120 132 200 / 0.28)"], [1, "rgb(70 80 140 / 0.28)"]]);
  ctx.lineWidth = 1.5;
  box(ctx, x + 0.75, y + 0.75, w - 1.5, h - 1.5, r);
  ctx.stroke();
}

/** Sunken groove. */
function well(ctx, x, y, w, h, r) {
  ctx.fillStyle = ramp(ctx, 0, y, 0, y + h, [[0, "#04060f"], [0.4, "#0a0e22"], [1, "#0f1430"]]);
  box(ctx, x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = ramp(ctx, 0, y, 0, y + h, [[0, "rgb(0 0 0 / 0.6)"], [1, "rgb(196 206 255 / 0.3)"]]);
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function brassCoin(ctx, x, y, r) {
  withShadow(ctx, 10, 5, () => {
    const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r * 1.1);
    [[0, "#fff0c8"], [0.5, "#f6bd4c"], [1, "#b36a10"]].forEach(([at, c]) => g.addColorStop(at, c));
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  });
}

function glow(ctx, x, y, r, color) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "transparent");
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

const PETAL = new Path2D("M0 -184 C34 -160 30 -136 0 -118 C-30 -136 -34 -160 0 -184Z");

function lotus(ctx, x, y, size, count, paint) {
  for (let i = 0; i < count; i++) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.rotate((i * 2 * Math.PI) / count);
    paint();
    ctx.restore();
  }
}

function backdrop(ctx, h) {
  ctx.fillStyle = "#0c1024";
  ctx.fillRect(0, 0, W, h);
  glow(ctx, W / 2, -60, 900, "#322f8c");
  // Stars from a small seeded generator, so a list always looks the same.
  let n = 11;
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 110; i++) {
    ctx.fillStyle = `rgb(223 228 255 / ${0.2 + next() * 0.55})`;
    ctx.beginPath();
    ctx.arc(next() * W, next() * h, 0.8 + next() * 1.7, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgb(249 202 107 / 0.14)";
  ctx.lineWidth = 1;
  lotus(ctx, W / 2, h + 60, 3.1, 24, () => ctx.stroke(PETAL));
  for (const r of [365, 575, 605]) {
    ctx.beginPath();
    ctx.arc(W / 2, h + 60, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  // Brass frame with a lit top edge
  withShadow(ctx, 20, 8, () => {
    ctx.strokeStyle = ramp(ctx, 0, 0, W, h, [[0, "#ffe6a8"], [0.25, "#c98a22"], [0.5, "#7d4d0d"], [0.72, "#d89b34"], [1, "#7a4a0a"]]);
    ctx.lineWidth = 9;
    box(ctx, 24, 24, W - 48, h - 48, 38);
    ctx.stroke();
  });
  ctx.strokeStyle = "rgb(249 202 107 / 0.3)";
  ctx.lineWidth = 1.5;
  box(ctx, 37, 37, W - 74, h - 74, 27);
  ctx.stroke();
}

const KALASH = [
  "M15 20c-7 5-8 15-1 22h20c7-7 6-17-1-22z", "M14 20h20", "M13 30q11 5 22 0",
  "M24 4c5 4 6 8 5 12H19c-1-4 0-8 5-12z", "M18 19C12 18 9 14 9 10c5 0 8 2 10 6M30 19c6-1 9-5 9-9-5 0-8 2-10 6",
].map((d) => new Path2D(d));

function emblem(ctx, x, y) {
  glow(ctx, x, y, 170, "rgb(246 189 76 / 0.42)");
  withShadow(ctx, 8, 4, () => {
    for (const [size, turn] of [[0.52, 0], [0.45, Math.PI / 16]]) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(turn);
      lotus(ctx, 0, 0, size, 16, () => {
        ctx.fillStyle = ramp(ctx, 0, -184, 0, -118, [[0, "#6a5a70"], [1, "#1b2044"]]);
        ctx.fill(PETAL);
        ctx.strokeStyle = "rgb(249 202 107 / 0.65)";
        ctx.lineWidth = 2;
        ctx.stroke(PETAL);
      });
      ctx.restore();
    }
  });
  brassCoin(ctx, x, y, 60);
  withShadow(ctx, 8, 4, () => {
    const g = ctx.createRadialGradient(x - 14, y - 26, 4, x, y, 56);
    g.addColorStop(0, "#333c74");
    g.addColorStop(1, "#11162f");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, 53, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.save();
  ctx.translate(x - 37, y - 37);
  ctx.scale(1.54, 1.54);
  Object.assign(ctx, { strokeStyle: ACCENT, lineWidth: 1.7, lineJoin: "round", lineCap: "round" });
  KALASH.forEach((p) => ctx.stroke(p));
  ctx.restore();
}

/** Works out every row, then splits the rows into pages. */
function layout(ctx, list) {
  const items = chosenItems(list);
  const cols = items.length > 7 ? 2 : 1;
  const colW = (W - EDGE * 2 - GAP * (cols - 1)) / cols;
  const cells = items.map((item, i) => {
    ctx.font = FONT.qty;
    const qty = item.qty.trim();
    const qtyW = qty ? Math.min(ctx.measureText(qty).width + 36, colW * 0.42) : 0;
    const room = colW - 92 - 24;
    const lines = wrap(ctx, FONT.item, item.name, room - (qtyW ? qtyW + 14 : 0));
    // A long name takes the full width, with the quantity under it.
    if (qty && lines.length > 2) {
      const full = wrap(ctx, FONT.item, item.name, room);
      return { n: i + 1, qty, qtyW, lines: full, under: true, h: full.length * LINE + 34 + QTY_ROW };
    }
    return { n: i + 1, qty, qtyW, lines, h: Math.max(82, lines.length * LINE + 34) };
  });
  const rows = [];
  for (let i = 0; i < cells.length; i += cols) {
    const row = cells.slice(i, i + cols);
    rows.push({ cells: row, h: Math.max(...row.map((c) => c.h)) });
  }

  const puja = list.puja.trim() ? wrap(ctx, FONT.puja, list.puja, W - EDGE * 2 - 40) : [];
  const contact = contactOf(list);
  const guruji = contact.guruji ? wrap(ctx, FONT.guruji, contact.guruji, W - EDGE * 2 - 90) : [];
  const { mobile } = contact;
  const services = wrapEven(ctx, FONT.services, SERVICES, W - EDGE * 2 - 24);
  const cardH = 48 + (guruji.length ? 40 + guruji.length * 54 : 0) + (mobile ? 50 : 0);
  const footH = 24 + cardH + 58 + services.length * SERVICE_LINE;

  const headFirst = 318 + (puja.length ? puja.length * 78 + 28 : 10);
  const headNext = 172;
  const pages = [{ top: headFirst, rows: [], y: headFirst }];
  const add = (row) => {
    let page = pages.at(-1);
    if (page.rows.length && page.y + row.h > MAX_H - BOTTOM) {
      page = { top: headNext, rows: [], y: headNext };
      pages.push(page);
    }
    page.rows.push(row);
    page.y += row.h + GAP;
  };
  rows.forEach(add);
  // The footer stays with at least one row, never alone on a page.
  let last = pages.at(-1);
  if (last.y + footH > MAX_H - BOTTOM && last.rows.length > 1) {
    const row = last.rows.pop();
    last.y -= row.h + GAP;
    last = { top: headNext, rows: [row], y: headNext + row.h + GAP };
    pages.push(last);
  }
  // Share the rows out, so the last page is not left with one or two.
  const before = pages.at(-2);
  while (before?.rows.length > 1) {
    const row = before.rows.at(-1);
    if (last.y + footH + row.h + GAP > before.y - row.h - GAP) break;
    before.rows.pop();
    before.y -= row.h + GAP;
    last.rows.unshift(row);
    last.y += row.h + GAP;
  }
  pages.forEach((p) => { p.h = Math.max(MIN_H, p.y + (p === last ? footH : 0) + BOTTOM); });
  return { pages, colW, puja, guruji, mobile, services, cardH, footH, count: items.length };
}

function drawPage(ctx, plan, index) {
  const { pages, colW, puja, guruji, mobile, services, cardH, footH, count } = plan;
  const page = pages[index];
  backdrop(ctx, page.h);

  if (index === 0) {
    emblem(ctx, W / 2, 162);
    write(ctx, "पूजा साहित्य यादी", W / 2, 290, FONT.title, ACCENT, "center");
    withShadow(ctx, 8, 4, () => puja.forEach((l, i) => write(ctx, l, W / 2, 362 + i * 78, FONT.puja, INK, "center")));
  } else {
    write(ctx, "पूजा साहित्य यादी", W / 2, 110, FONT.pujaSmall, ACCENT, "center");
  }

  let y = page.top;
  for (const row of page.rows) {
    row.cells.forEach((c, i) => {
      const x = EDGE + i * (colW + GAP);
      const mid = y + row.h / 2;
      slab(ctx, x, y, colW, row.h, 22);
      brassCoin(ctx, x + 48, mid, 27);
      write(ctx, String(c.n), x + 48, mid + 2, FONT.number, "#221500", "center");
      const textMid = c.under ? mid - QTY_ROW / 2 : mid;
      c.lines.forEach((l, k) => write(ctx, l, x + 92, textMid + 3 + (k - (c.lines.length - 1) / 2) * LINE, FONT.item, INK));
      if (c.qty) {
        const qx = c.under ? x + 92 : x + colW - c.qtyW - 16;
        const qy = c.under ? textMid + (c.lines.length * LINE + QTY_ROW) / 2 : mid;
        well(ctx, qx, qy - 27, c.qtyW, 54, 27);
        ctx.font = FONT.qty;
        const squeeze = Math.min(1, (c.qtyW - 28) / ctx.measureText(c.qty).width);
        write(ctx, c.qty, qx + c.qtyW / 2, qy + 3, squeeze < 1 ? FONT.qty.replace("31px", `${Math.floor(31 * squeeze)}px`) : FONT.qty, ACCENT, "center");
      }
    });
    y += row.h + GAP;
  }

  const isLast = index === pages.length - 1;
  if (isLast) {
    let fy = page.h - BOTTOM - footH + 24;
    slab(ctx, EDGE, fy, W - EDGE * 2, cardH, 26);
    // A gold line that fades at both ends, then what can be booked.
    const ruleY = fy + cardH + 30;
    ctx.fillStyle = ramp(ctx, W / 2 - 230, 0, W / 2 + 230, 0, [[0, "rgb(249 202 107 / 0)"], [0.5, ACCENT], [1, "rgb(249 202 107 / 0)"]]);
    ctx.fillRect(W / 2 - 230, ruleY, 460, 2);
    services.forEach((l, i) => write(ctx, l, W / 2, ruleY + 28 + SERVICE_LINE / 2 + i * SERVICE_LINE, FONT.services, INK, "center"));
    fy += 24;
    if (guruji.length) {
      write(ctx, "गुरुजी", W / 2, fy + 18, FONT.small, ASH, "center");
      guruji.forEach((l, i) => write(ctx, l, W / 2, fy + 66 + i * 54, FONT.guruji, ACCENT, "center"));
      fy += 40 + guruji.length * 54;
    }
    if (mobile) write(ctx, `संपर्क: ${mobile}`, W / 2, fy + 26, FONT.item, INK, "center");
  }
  const note = pages.length > 1 ? `पान ${index + 1} / ${pages.length}` : `एकूण ${count} वस्तू`;
  write(ctx, note, W / 2, page.h - 60, FONT.small, ASH, "center");
}

/** One JPEG per page: [{ blob, width, height }] */
export async function drawList(list) {
  const sample = "पूजा साहित्य 108 abc";
  await Promise.all(Object.values(FONT).map((f) => document.fonts.load(f, sample)));
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  const plan = layout(ctx, list);
  const result = [];
  for (let i = 0; i < plan.pages.length; i++) {
    canvas.width = W * SCALE;
    canvas.height = Math.round(plan.pages[i].h * SCALE);
    ctx.scale(SCALE, SCALE);
    drawPage(ctx, plan, i);
    const blob = await new Promise((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("canvas export failed"))), "image/jpeg", 0.92));
    result.push({ blob, width: canvas.width, height: canvas.height });
  }
  canvas.width = canvas.height = 0; // frees the memory at once on older phones
  return result;
}
