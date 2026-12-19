import mongoose from "mongoose";
import { env } from "./env.js";

/**
 * Connects Mongoose to MongoDB using the configured URI.
 * @returns Resolves once the connection is established.
 * @throws {Error} When MongoDB cannot be reached or the URI is invalid.
 */
export async function connectDB(): Promise<void> {
  mongoose.set("strictQuery", true);
  await mongoose.connect(env.MONGO_URI);
  console.log("MongoDB connected successfully");
}
