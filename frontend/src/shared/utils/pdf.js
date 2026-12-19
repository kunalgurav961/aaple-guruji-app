const PAGE_WIDTH = 595; // A4 width in points

/** A PDF with one full-page JPEG per page. Pictures keep Devanagari exactly as drawn. */
export async function imagesToPdf(pages) {
  const encoder = new TextEncoder();
  const parts = [];
  const offsets = [];
  let size = 0;
  const put = (part) => {
    const bytes = typeof part === "string" ? encoder.encode(part) : part;
    parts.push(bytes);
    size += bytes.length;
  };
  const object = (id, ...body) => {
    offsets[id] = size;
    put(`${id} 0 obj\n`);
    body.forEach(put);
    put("\nendobj\n");
  };
  const stream = (dict, bytes) => [`<< ${dict} /Length ${bytes.length} >>\nstream\n`, bytes, "\nendstream"];

  put("%PDF-1.4\n%\u00e2\u00e3\n");
  object(1, "<< /Type /Catalog /Pages 2 0 R >>");
  object(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`);
  for (const [i, { blob, width, height }] of pages.entries()) {
    const id = 3 + i * 3;
    const h = ((PAGE_WIDTH * height) / width).toFixed(2);
    object(id, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PAGE_WIDTH} ${h}] /Resources << /XObject << /Im ${id + 2} 0 R >> >> /Contents ${id + 1} 0 R >>`);
    object(id + 1, ...stream("", encoder.encode(`${PAGE_WIDTH} 0 0 ${h} 0 0 cm /Im Do`)));
    object(id + 2, ...stream(
      `/Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`,
      new Uint8Array(await blob.arrayBuffer())));
  }
  const xref = size;
  put(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  offsets.slice(1).forEach((o) => put(`${String(o).padStart(10, "0")} 00000 n \n`));
  put(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
  return new Blob(parts, { type: "application/pdf" });
}
