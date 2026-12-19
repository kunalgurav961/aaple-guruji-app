import { Schema, model } from "mongoose";

/** One client-created record, owned by a user. Deleted records stay as tombstones so other devices learn of it. */
export const syncItemSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    itemId: { type: String, required: true },
    kind: { type: String, required: true, enum: ["event", "sahitya"] },
    data: { type: Schema.Types.Mixed, default: {} },
    updatedAt: { type: Number, required: true },
    deleted: { type: Boolean, default: false },
  },
  { minimize: false }
);
syncItemSchema.index({ user: 1, itemId: 1 }, { unique: true });

/** Sync item model. Imported only by the DAO layer. */
export const SyncItemModel = model("SyncItem", syncItemSchema);
