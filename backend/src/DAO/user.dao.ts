import { UserModel } from "../models/user.model.js";
import type { RegisterInput, UserDocument } from "../types/user.js";

// The DAO is the only layer that touches the User model. Functions return a
// document or null and never throw AppError; database errors propagate to the
// error middleware (e.g. duplicate key 11000 -> 409).

/**
 * Creates a user. The password is hashed by the model's pre-save hook.
 * @param input - Validated registration data.
 * @returns The created user document.
 * @throws {MongoServerError} With code 11000 when the email already exists.
 */
export async function createUser(input: RegisterInput): Promise<UserDocument> {
  return UserModel.create(input);
}

/**
 * Finds a user by email, including the password hash (for login only).
 * @param email - Normalized email address.
 * @returns The user document or null.
 */
export async function findUserByEmail(email: string): Promise<UserDocument | null> {
  return UserModel.findOne({ email }).select("+password").exec();
}

/**
 * Finds a user by id without sensitive fields.
 * @param id - User id.
 * @returns The user document or null.
 */
export async function findUserById(id: string): Promise<UserDocument | null> {
  return UserModel.findById(id).exec();
}

/**
 * Finds a user by id, including the stored refresh-token hash.
 * @param id - User id.
 * @returns The user document or null.
 */
export async function findUserByIdWithRefreshToken(id: string): Promise<UserDocument | null> {
  return UserModel.findById(id).select("+refreshToken").exec();
}

/**
 * Replaces the stored refresh-token hash.
 * @param id - User id.
 * @param refreshTokenHash - SHA-256 hash of the new refresh token.
 * @returns The updated user document or null.
 */
export async function updateRefreshToken(
  id: string,
  refreshTokenHash: string
): Promise<UserDocument | null> {
  return UserModel.findByIdAndUpdate(
    id,
    { refreshToken: refreshTokenHash },
    { returnDocument: "after" }
  ).exec();
}

/**
 * Clears the stored refresh token, invalidating the current session.
 * @param id - User id.
 * @returns The updated user document or null.
 */
export async function clearRefreshToken(id: string): Promise<UserDocument | null> {
  return UserModel.findByIdAndUpdate(id, { refreshToken: null }, { returnDocument: "after" }).exec();
}

/**
 * Makes one account the admin and takes the role away from any other.
 * @param email - Normalized email address of an existing account.
 * @returns False when there is no such account; then nothing changes.
 */
export async function setOnlyAdmin(email: string): Promise<boolean> {
  const { matchedCount } = await UserModel.updateOne({ email }, { role: "admin" }).exec();
  if (matchedCount === 0) return false;
  await UserModel.updateMany({ email: { $ne: email }, role: "admin" }, { role: "user" }).exec();
  return true;
}
