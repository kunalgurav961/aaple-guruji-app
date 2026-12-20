import { Router } from "express";
import authRouter from "./auth.routes.js";
import catalogRouter from "./catalog.routes.js";
import dataRouter from "./data.routes.js";
import settingsRouter from "./settings.routes.js";

/** Root API router, mounted at /api/v1. */
const router: Router = Router();

router.use("/auth", authRouter);
router.use("/settings", settingsRouter);
router.use(catalogRouter);
router.use(dataRouter);

export default router;
