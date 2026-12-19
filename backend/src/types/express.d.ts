import type { UserDocument } from "./user.js";

declare global {
  namespace Express {
    interface Request {
      /** Set by the auth middleware once the bearer token is verified. */
      user?: UserDocument;
    }
  }
}

export {};
