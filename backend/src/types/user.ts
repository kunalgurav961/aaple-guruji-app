import type { InferSchemaType, Types } from "mongoose";
import type { UserModel, userSchema } from "../models/user.model.js";

/** Persisted user shape, derived from the Mongoose schema. */
export type User = InferSchemaType<typeof userSchema> & { _id: Types.ObjectId };

/** Hydrated Mongoose user document, including instance methods. */
export type UserDocument = InstanceType<typeof UserModel>;

/** Validated body for POST /auth/register. */
export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

/** Validated body for POST /auth/login. */
export interface LoginInput {
  email: string;
  password: string;
}

/** User fields that are safe to return to clients. Never includes password or refresh token. */
export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: User["role"];
  createdAt: Date;
  updatedAt: Date;
}

/** Access + refresh token pair issued on register, login and refresh. */
export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

/** Claims embedded in both access and refresh tokens. */
export interface TokenPayload {
  id: string;
  email: string;
}
