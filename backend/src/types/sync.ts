import type { InferSchemaType } from "mongoose";
import type { syncItemSchema } from "../models/syncItem.model.js";

/** Persisted sync item (a register entry or a sahitya list). */
export type SyncItem = InferSchemaType<typeof syncItemSchema>;

/** Kinds of records a guruji can store. */
export const SYNC_KINDS = ["event", "sahitya"] as const;
export type SyncKind = (typeof SYNC_KINDS)[number];

/** One record as exchanged with the client. `updatedAt` is epoch milliseconds. */
export interface SyncRecord {
  id: string;
  kind: SyncKind;
  data: Record<string, unknown>;
  updatedAt: number;
  deleted: boolean;
}
