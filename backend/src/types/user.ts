import type { InferSchemaType, Types } from "mongoose";
import type { UserModel, userSchema } from "../models/user.model.js";

/** Roles a person may choose when signing up. "admin" is given only on the server. */
export const SIGNUP_ROLES = ["guruji", "yajman"] as const;
export type SignupRole = (typeof SIGNUP_ROLES)[number];
export const ROLES = [...SIGNUP_ROLES, "admin"] as const;
export type Role = (typeof ROLES)[number];

/** Persisted user shape, derived from the Mongoose schema. */
export type User = InferSchemaType<typeof userSchema> & { _id: Types.ObjectId };

/** Hydrated Mongoose user document, including instance methods. */
export type UserDocument = InstanceType<typeof UserModel>;

/** What Google tells us about the person who signed in. */
export interface GoogleProfile {
  googleId: string;
  email: string;
  name: string;
}

/** Validated body for PUT /auth/profile. The guruji fields are ignored for a yajman. */
export interface ProfileInput {
  role: SignupRole;
  name: string;
  mobile: string;
  city?: string;
  areas?: string;
  experience?: number;
  pujas?: string[];
}

/** User fields that are safe to return to clients. `role` is null until sign-up is finished. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: Role | null;
  mobile: string;
  city: string;
  areas: string;
  experience: number | null;
  pujas: string[];
  createdAt: Date;
}

/** Access + refresh token pair issued on login and refresh. */
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/** Claims in an access token. */
export interface TokenPayload {
  id: string;
}

/** Claims in a refresh token: the user and the signed-in device. */
export interface RefreshPayload extends TokenPayload {
  sid: string;
}
