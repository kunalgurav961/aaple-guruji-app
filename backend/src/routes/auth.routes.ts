import { Router } from "express";
import { login, logout, me, refresh, register } from "../controller/auth.controller.js";
import { authenticate } from "../middleware/auth.middleware.js";
import { limitTo } from "../middleware/rateLimit.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { loginValidator, registerValidator } from "../validators/auth.validator.js";

/** Auth routes, mounted at /api/v1/auth. */
const authRouter: Router = Router();

authRouter.post("/register", limitTo(20), registerValidator, validate, register);
authRouter.post("/login", limitTo(20), loginValidator, validate, login);
authRouter.post("/refresh", refresh);
authRouter.post("/logout", logout);
authRouter.get("/me", authenticate, me);

export default authRouter;
