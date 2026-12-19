import bcrypt from "bcryptjs";
import { Schema, model } from "mongoose";

const SALT_ROUNDS = 10;

/** Mongoose schema for users. `password` and `refreshToken` are never selected by default. */
export const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, select: false },
    /** Given only by `npm run make-admin`, never from a request. */
    role: { type: String, enum: ["user", "admin"], required: true, default: "user" },
    /** SHA-256 hash of the current refresh token; null when logged out. */
    refreshToken: { type: String, select: false, default: null },
  },
  {
    timestamps: true,
    methods: {
      /**
       * Compares a plaintext password with the stored hash.
       * Requires the document to have been loaded with `+password`.
       * @param candidate - Plaintext password to check.
       * @returns True when the password matches.
       */
      async comparePassword(candidate: string): Promise<boolean> {
        if (!this.password) return false;
        return bcrypt.compare(candidate, this.password);
      },
    },
  }
);

/** Hashes the password whenever it is created or changed. */
userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, SALT_ROUNDS);
});

/** User model. Imported only by the DAO layer (and type-only by types/user.ts). */
export const UserModel = model("User", userSchema);
