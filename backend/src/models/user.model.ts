import { Schema, model } from "mongoose";

/** People who signed in with Google. There are no passwords. */
export const userSchema = new Schema(
  {
    googleId: { type: String, unique: true, sparse: true },
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    /** Null until the person finishes sign-up. "admin" is given only by `npm run make-admin`. */
    role: { type: String, enum: ["guruji", "yajman", "admin", null], default: null },
    mobile: { type: String, default: "" },
    // Guruji only
    city: { type: String, default: "" },
    areas: { type: String, default: "" },
    experience: { type: Number, default: null },
    pujas: { type: [String], default: [] },
  },
  { timestamps: true }
);

/** User model. Imported only by the DAO layer (and type-only by types/user.ts). */
export const UserModel = model("User", userSchema);
