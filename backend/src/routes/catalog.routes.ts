import express, { Router } from "express";
import {
  getAartiAudio, getMuhurts, getPujas, getUsers, patchPuja, postMuhurt, postPuja, putAartiAudio, putMuhurt,
  removeAartiAudio, removeMuhurt,
} from "../controller/catalog.controller.js";
import { authenticate, requireAdmin } from "../middleware/auth.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import { AUDIO_DIR } from "../services/audio.service.js";
import {
  aartiValidator, idValidator, muhurtValidator, newPujaValidator, pujaValidator, roleValidator,
} from "../validators/catalog.validator.js";

/** Content looked after by the admin, mounted at /api/v1. Everybody who is logged in may read it. */
const catalogRouter: Router = Router();
const admin = [authenticate, requireAdmin];

catalogRouter.get("/pujas", authenticate, getPujas);
catalogRouter.post("/pujas", admin, newPujaValidator, validate, postPuja);
catalogRouter.patch("/pujas/:id", admin, pujaValidator, validate, patchPuja);

catalogRouter.get("/muhurts", authenticate, getMuhurts);
catalogRouter.post("/muhurts", admin, muhurtValidator, validate, postMuhurt);
catalogRouter.put("/muhurts/:id", admin, idValidator, muhurtValidator, validate, putMuhurt);
catalogRouter.delete("/muhurts/:id", admin, idValidator, validate, removeMuhurt);

catalogRouter.get("/aarti-audio", authenticate, getAartiAudio);
catalogRouter.put("/aarti-audio/:id", admin, aartiValidator, validate,
  express.raw({ type: () => true, limit: "15mb" }), putAartiAudio);
catalogRouter.delete("/aarti-audio/:id", admin, aartiValidator, validate, removeAartiAudio);
// The player cannot send a login token, so the files are open. Their names are random and change with each upload.
catalogRouter.use("/audio", express.static(AUDIO_DIR, { index: false, immutable: true, maxAge: "1y" }));

catalogRouter.get("/users", admin, roleValidator, validate, getUsers);

export default catalogRouter;
