import { randomBytes } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { env } from "../config/env.js";

export const AUDIO_DIR = path.resolve(env.UPLOADS_DIR, "audio");

/**
 * Recognises the recording by its first bytes; the name and type sent by the browser prove nothing.
 * @param data - File content.
 * @returns The extension to save it with, or null when it is not MP3 or M4A.
 */
function extensionOf(data: Buffer): "mp3" | "m4a" | null {
  if (data.length < 1000) return null;
  if (data.toString("latin1", 4, 8) === "ftyp") return "m4a";
  const isFrame = data[0] === 0xff && ((data[1] ?? 0) & 0xe6) === 0xe2; // MPEG audio, layer III
  return isFrame || data.toString("latin1", 0, 3) === "ID3" ? "mp3" : null;
}

/**
 * Stores a recording under a new name, so phones never play an old cached copy.
 * @param id - Aarti id, used in the name.
 * @param data - File content.
 * @returns The file name, or null when it is not a supported recording.
 */
export async function storeAudio(id: string, data: Buffer): Promise<string | null> {
  const extension = extensionOf(data);
  if (!extension) return null;
  const file = `${id}-${randomBytes(6).toString("hex")}.${extension}`;
  await mkdir(AUDIO_DIR, { recursive: true });
  await writeFile(path.join(AUDIO_DIR, file), data, { flag: "wx" });
  return file;
}

/** Deletes a stored recording. A missing file is fine. */
export async function removeAudio(file: string | undefined): Promise<void> {
  if (file) await rm(path.join(AUDIO_DIR, path.basename(file)), { force: true });
}
