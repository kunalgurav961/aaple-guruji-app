import { UserModel } from "../models/user.model.js";
import type { GoogleProfile, ProfileInput, Role, UserDocument } from "../types/user.js";

// The DAO is the only layer that touches the User model. Functions return a
// document or null and never throw AppError; database errors propagate to the
// error middleware.

/**
 * Finds the account of a Google user, linking an older account with the same
 * email, or creates one. Google has verified the email before this is called.
 * @param profile - Verified Google profile.
 * @returns The account.
 */
export async function findOrCreateGoogleUser({ googleId, email, name }: GoogleProfile): Promise<UserDocument> {
  const known = await UserModel.findOneAndUpdate({ googleId }, { email }, { returnDocument: "after" }).exec();
  if (known) return known;
  return UserModel.findOneAndUpdate(
    { email },
    { $set: { googleId }, $setOnInsert: { name } },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  ).exec();
}

/**
 * Finds a user by id.
 * @param id - User id.
 * @returns The user document or null.
 */
export async function findUserById(id: string): Promise<UserDocument | null> {
  return UserModel.findById(id).exec();
}

/**
 * Saves the sign-up form or a later change to it.
 * @param id - User id.
 * @param input - Validated profile; `role` is left out when it must not change.
 * @returns The updated user document or null.
 */
export async function updateProfile(
  id: string,
  input: Omit<ProfileInput, "role"> & { role?: ProfileInput["role"] }
): Promise<UserDocument | null> {
  return UserModel.findByIdAndUpdate(id, { $set: input }, { returnDocument: "after", runValidators: true }).exec();
}

/**
 * Lists people of one role, newest first.
 * @param role - Role to list.
 * @returns Matching users.
 */
export async function findUsersByRole(role: Role): Promise<UserDocument[]> {
  return UserModel.find({ role }).sort({ createdAt: -1 }).limit(1000).exec();
}

/**
 * Makes one account the admin. Any other admin has to choose a role again.
 * @param email - Email address of an existing account.
 * @returns False when there is no such account; then nothing changes.
 */
export async function setOnlyAdmin(email: string): Promise<boolean> {
  const { matchedCount } = await UserModel.updateOne({ email }, { role: "admin" }).exec();
  if (matchedCount === 0) return false;
  await UserModel.updateMany({ email: { $ne: email }, role: "admin" }, { role: null }).exec();
  return true;
}

/**
 * Brings accounts from the time of passwords up to date: they keep their records
 * and choose a role at the next login. Does nothing when there are none.
 */
export async function upgradeOldAccounts(): Promise<void> {
  await UserModel.collection.updateMany({ role: "user" }, { $set: { role: null } });
  await UserModel.collection.updateMany(
    { $or: [{ password: { $exists: true } }, { refreshToken: { $exists: true } }] },
    { $unset: { password: "", refreshToken: "" } }
  );
}
