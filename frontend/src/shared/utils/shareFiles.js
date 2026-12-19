export function downloadFiles(files) {
  for (const file of files) {
    const url = URL.createObjectURL(file);
    const link = Object.assign(document.createElement("a"), { href: url, download: file.name });
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  }
}

/**
 * Opens the phone's share sheet, where the user picks WhatsApp. Must be called straight from a tap.
 * Returns "shared", "cancelled", or "downloaded" where the browser cannot share files.
 */
export async function shareFiles(files) {
  if (navigator.canShare?.({ files })) {
    try {
      await navigator.share({ files });
      return "shared";
    } catch (error) {
      if (error.name === "AbortError") return "cancelled";
    }
  }
  downloadFiles(files);
  return "downloaded";
}
