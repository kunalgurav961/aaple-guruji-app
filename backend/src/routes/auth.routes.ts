import { Router } from "express";
import { finishGoogleLogin, logout, putProfile, refresh, startGoogleLogin } from "../controller/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { limitTo } from "../middleware/rateLimit.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { profileValidator } from "../validators/auth.validator.js";

/** Auth routes, mounted at /api/v1/auth. */
const authRouter: Router = Router();

authRouter.get("/google", limitTo(60), startGoogleLogin);
authRouter.get("/google/callback", limitTo(60), finishGoogleLogin);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);
authRouter.put("/profile", authenticate, profileValidator, validate, putProfile);

export default authRouter;
