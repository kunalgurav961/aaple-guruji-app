import dotenv from "dotenv";

dotenv.config({ quiet: true });

/** Allowed runtime environments. */
export type NodeEnv = "development" | "production" | "test";

/** Typed, validated application configuration. */
export interface EnvConfig {
  readonly NODE_ENV: NodeEnv;
  readonly IS_PRODUCTION: boolean;
  readonly PORT: number;
  /** Address to listen on. Use 127.0.0.1 behind nginx, so nobody can bypass it. */
  readonly HOST: string;
  readonly MONGO_URI: string;
  readonly ACCESS_TOKEN_SECRET: string;
  readonly REFRESH_TOKEN_SECRET: string;
  /** Address people open the app at, without a slash at the end. Google sends them back here. */
  readonly APP_URL: string;
  /** Google login. While either is empty, nobody can log in. */
  readonly GOOGLE_CLIENT_ID: string;
  readonly GOOGLE_CLIENT_SECRET: string;
  /** Folder for recordings uploaded by the admin. Never inside the git-tracked code. */
  readonly UPLOADS_DIR: string;
  /** Web Push keys. Empty strings disable reminders. */
  readonly VAPID_PUBLIC_KEY: string;
  readonly VAPID_PRIVATE_KEY: string;
  readonly VAPID_SUBJECT: string;
}

const NODE_ENVS: readonly NodeEnv[] = ["development", "production", "test"];
const MIN_SECRET_LENGTH = 32;

/**
 * Reads a required environment variable.
 * @param key - Variable name.
 * @returns The trimmed, non-empty value.
 * @throws {Error} When the variable is missing or blank.
 */
function requireEnv(key: string): string {
  const value = process.env[key]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
  return value;
}

/**
 * Reads a JWT secret and enforces a minimum length.
 * @param key - Variable name.
 * @returns The secret.
 * @throws {Error} When the secret is missing or too short.
 */
function requireSecret(key: string): string {
  const value = requireEnv(key);
  if (value.length < MIN_SECRET_LENGTH) {
    throw new Error(`${key} must be at least ${MIN_SECRET_LENGTH} characters long`);
  }
  return value;
}

/**
 * Parses and validates NODE_ENV.
 * @returns A valid NodeEnv, defaulting to "development".
 * @throws {Error} When NODE_ENV holds an unknown value.
 */
function parseNodeEnv(): NodeEnv {
  const value = (process.env.NODE_ENV?.trim() || "development") as NodeEnv;
  if (!NODE_ENVS.includes(value)) {
    throw new Error(`NODE_ENV must be one of: ${NODE_ENVS.join(", ")}`);
  }
  return value;
}

/**
 * Parses and validates PORT.
 * @returns A TCP port number, defaulting to 3000.
 * @throws {Error} When PORT is not an integer between 1 and 65535.
 */
function parsePort(): number {
  const raw = process.env.PORT?.trim() || "3000";
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be an integer between 1 and 65535");
  }
  return port;
}

const NODE_ENV = parseNodeEnv();
const ACCESS_TOKEN_SECRET = requireSecret("ACCESS_TOKEN_SECRET");
const REFRESH_TOKEN_SECRET = requireSecret("REFRESH_TOKEN_SECRET");

if (ACCESS_TOKEN_SECRET === REFRESH_TOKEN_SECRET) {
  throw new Error("ACCESS_TOKEN_SECRET and REFRESH_TOKEN_SECRET must be different");
}

/** Frozen application configuration. The only place `process.env` is read. */
export const env: EnvConfig = Object.freeze({
  NODE_ENV,
  IS_PRODUCTION: NODE_ENV === "production",
  PORT: parsePort(),
  HOST: process.env.HOST?.trim() || "::",
  MONGO_URI: requireEnv("MONGO_URI"),
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET,
  APP_URL: (process.env.APP_URL?.trim() || (NODE_ENV === "production" ? "https://aapleguruji.in" : "http://localhost:5173")).replace(/\/+$/, ""),
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID?.trim() ?? "",
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET?.trim() ?? "",
  UPLOADS_DIR: process.env.UPLOADS_DIR?.trim() || "uploads",
  VAPID_PUBLIC_KEY: process.env.VAPID_PUBLIC_KEY?.trim() ?? "",
  VAPID_PRIVATE_KEY: process.env.VAPID_PRIVATE_KEY?.trim() ?? "",
  VAPID_SUBJECT: process.env.VAPID_SUBJECT?.trim() || "mailto:admin@example.com",
});
