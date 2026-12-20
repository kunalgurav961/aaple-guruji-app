import { Schema, model } from "mongoose";

/**
 * One signed-in device. Holds SHA-256 hashes of refresh tokens, never the tokens.
 * `previousHash` stays valid until the newest token is used, because on a weak
 * connection a phone may never receive the newest one.
 */
export const sessionSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: "User", required: true, index: true },
  tokenHash: { type: String, required: true },
  previousHash: { type: String, default: null },
  expiresAt: { type: Date, required: true },
});
// MongoDB removes a session once it expires.
sessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

/** Session model. Imported only by the DAO layer. */
export const SessionModel = model("Session", sessionSchema);
