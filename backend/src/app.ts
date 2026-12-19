import cookieParser from "cookie-parser";
import express, { type Express } from "express";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./config/env.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { notFound } from "./middleware/notFound.middleware.js";
import router from "./routes/index.routes.js";

/** Express application: middleware wiring and route mounting only. */
const app: Express = express();

app.disable("x-powered-by");
// One reverse proxy (nginx / host) in production, so rate limits see the real client IP.
if (env.IS_PRODUCTION) app.set("trust proxy", 1);

app.use(helmet());
app.use("/api/v1/sync", express.json({ limit: "3mb" }));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());
app.use(morgan(env.IS_PRODUCTION ? "combined" : "dev"));
app.use("/api/v1", router);
app.use(notFound);
app.use(errorHandler);

export default app;
