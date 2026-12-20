import type { InferSchemaType, Types } from "mongoose";
import type { aartiAudioSchema, muhurtSchema, pujaSchema } from "../models/catalog.model.js";

/** Content the admin looks after: pujas, muhurts and aarti recordings. */
export type Puja = InferSchemaType<typeof pujaSchema> & { _id: Types.ObjectId };
export type Muhurt = InferSchemaType<typeof muhurtSchema> & { _id: Types.ObjectId };
export type AartiAudio = InferSchemaType<typeof aartiAudioSchema>;

export interface PujaInput {
  name?: string;
  active?: boolean;
}

/** Dates are "YYYY-MM-DD" and times "HH:mm", as the admin typed them (Indian time). */
export interface MuhurtInput {
  kind: string;
  date: string;
  from: string;
  to: string;
  note: string;
}

/** Aartis that can have a recording. Must match the ids in frontend/src/features/devpuja/content.js. */
export const AARTI_IDS = ["ganpati", "durga", "shankar", "datta", "vitthal", "mantrapushpanjali"] as const;
export type AartiId = (typeof AARTI_IDS)[number];
