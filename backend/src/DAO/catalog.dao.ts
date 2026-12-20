import { AartiAudioModel, MuhurtModel, PujaModel } from "../models/catalog.model.js";
import type { AartiAudio, AartiId, Muhurt, MuhurtInput, Puja, PujaInput } from "../types/catalog.js";

const FIRST_PUJAS = [
  "सत्यनारायण पूजा", "वास्तुशांती", "गृहप्रवेश", "रुद्राभिषेक", "नवग्रह शांती", "नवग्रह जप", "हवन",
];

/** Fills the list of pujas once, when it is still empty. */
export async function addFirstPujas(): Promise<void> {
  if (await PujaModel.exists({})) return;
  for (const name of FIRST_PUJAS) await PujaModel.create({ name }); // one by one, so the order is kept
}

/** All pujas, hidden ones included, in the order they were added. */
export async function findPujas(): Promise<Puja[]> {
  return PujaModel.find().sort({ createdAt: 1, _id: 1 }).lean<Puja[]>().exec();
}

export async function createPuja(name: string): Promise<Puja> {
  return PujaModel.create({ name });
}

export async function updatePuja(id: string, input: PujaInput): Promise<Puja | null> {
  return PujaModel.findByIdAndUpdate(id, { $set: input }, { returnDocument: "after" }).lean<Puja>().exec();
}

/** Muhurts from a given day on, earliest first. */
export async function findMuhurts(fromDate: string): Promise<Muhurt[]> {
  return MuhurtModel.find({ date: { $gte: fromDate } }).sort({ date: 1, from: 1 }).lean<Muhurt[]>().exec();
}

export async function createMuhurt(input: MuhurtInput): Promise<Muhurt> {
  return MuhurtModel.create(input);
}

export async function updateMuhurt(id: string, input: MuhurtInput): Promise<Muhurt | null> {
  return MuhurtModel.findByIdAndUpdate(id, { $set: input }, { returnDocument: "after" }).lean<Muhurt>().exec();
}

export async function deleteMuhurt(id: string): Promise<boolean> {
  return (await MuhurtModel.deleteOne({ _id: id }).exec()).deletedCount === 1;
}

export async function findAartiAudio(): Promise<AartiAudio[]> {
  return AartiAudioModel.find().lean<AartiAudio[]>().exec();
}

/**
 * Points an aarti to a new recording.
 * @returns The file it replaces, so it can be deleted.
 */
export async function saveAartiAudio(id: AartiId, file: string): Promise<string | undefined> {
  const old = await AartiAudioModel.findByIdAndUpdate(id, { file }, { upsert: true, returnDocument: "before" }).exec();
  return old?.file;
}

/** @returns The file that belonged to the aarti, if there was one. */
export async function deleteAartiAudio(id: AartiId): Promise<string | undefined> {
  return (await AartiAudioModel.findByIdAndDelete(id).exec())?.file;
}
