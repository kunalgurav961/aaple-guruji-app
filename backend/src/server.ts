import app from "./app.js";
import { connectDB } from "./config/db.js";
import { env } from "./config/env.js";
import { startReminderScheduler } from "./services/push.service.js";

await connectDB();
startReminderScheduler();

app.listen(env.PORT, env.HOST, () => {
  console.log(`Server is running on port ${env.PORT} (${env.NODE_ENV})`);
});
