import { SessionModel } from "../models/session.model.js";

const MAX_DEVICES = 10;

/**
 * Creates a session id without a token yet; the token needs the id inside it.
 * The oldest sessions go when there are too many.
 * @param user - User id.
 * @param makeHash - Builds the token for the new session id and returns its hash.
 * @param expiresAt - When the session ends if it is not used.
 */
export async function createSession(
  user: string,
  makeHash: (sid: string) => string,
  expiresAt: Date
): Promise<void> {
  const session = new SessionModel({ user, expiresAt });
  session.tokenHash = makeHash(session._id.toString());
  await session.save();
  const extra = await SessionModel.find({ user }).sort({ expiresAt: -1 }).skip(MAX_DEVICES).select("_id").exec();
  if (extra.length > 0) await SessionModel.deleteMany({ _id: { $in: extra.map((s) => s._id) } }).exec();
}

/**
 * Swaps the refresh token of a session, in one step so two requests can't both win.
 * @param sid - Session id.
 * @param presentedHash - Hash of the token that was sent.
 * @param nextHash - Hash of its replacement.
 * @param expiresAt - New end of the session.
 * @returns False when the sent token is not the newest one or the one before it.
 */
export async function rotateSession(
  sid: string,
  presentedHash: string,
  nextHash: string,
  expiresAt: Date
): Promise<boolean> {
  const change = { $set: { tokenHash: nextHash, previousHash: presentedHash, expiresAt } };
  const { matchedCount } = await SessionModel.updateOne(
    { _id: sid, $or: [{ tokenHash: presentedHash }, { previousHash: presentedHash }] },
    change
  ).exec();
  return matchedCount === 1;
}

/**
 * Ends one session.
 * @param sid - Session id.
 */
export async function deleteSession(sid: string): Promise<void> {
  await SessionModel.deleteOne({ _id: sid }).exec();
}
