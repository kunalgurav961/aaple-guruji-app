import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { setOnlyAdmin } from "../DAO/user.dao.js";

// Usage: npm run make-admin -- someone@example.com
// The role can only be given here, on the server. No API request can set it.
const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: npm run make-admin -- <email>");
  process.exit(1);
}

await connectDB();
const done = await setOnlyAdmin(email);
console.log(done ? `${email} is now the only admin` : `No account with ${email}. Nothing changed.`);
await mongoose.disconnect();
process.exit(done ? 0 : 1);
