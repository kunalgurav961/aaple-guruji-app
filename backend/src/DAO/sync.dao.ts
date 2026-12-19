import { SyncItemModel } from "../models/syncItem.model.js";
import type { SyncKind, SyncRecord } from "../types/sync.js";

const DUPLICATE_KEY = 11000;

/**
 * Upserts records, keeping whichever version is newest. When the stored copy is
 * newer the filter misses and the upsert hits the unique index, which is expected.
 * @param userId - Owner.
 * @param records - Validated client records.
 */
export async function saveNewerRecords(userId: string, records: SyncRecord[]): Promise<void> {
  if (records.length === 0) return;
  const operations = records.map((r) => ({
    updateOne: {
      filter: { user: userId, itemId: r.id, updatedAt: { $lt: r.updatedAt } },
      update: { $set: { kind: r.kind, data: r.data, updatedAt: r.updatedAt, deleted: r.deleted } },
      upsert: true,
    },
  }));
  try {
    await SyncItemModel.bulkWrite(operations, { ordered: false });
  } catch (err) {
    const failures = (err as { writeErrors?: { code?: number }[] }).writeErrors;
    const list = Array.isArray(failures) ? failures : failures ? [failures] : [];
    if (list.length === 0 || list.some((e) => (e as { code?: number }).code !== DUPLICATE_KEY)) throw err;
  }
}

/**
 * Lists every record of a user, tombstones included.
 * @param userId - Owner.
 * @returns Records in client format.
 */
export async function findRecordsByUser(userId: string): Promise<SyncRecord[]> {
  const items = await SyncItemModel.find({ user: userId }).lean().exec();
  return items.map((i) => ({
    id: i.itemId,
    kind: i.kind as SyncKind,
    data: (i.data ?? {}) as Record<string, unknown>,
    updatedAt: i.updatedAt,
    deleted: i.deleted,
  }));
}
