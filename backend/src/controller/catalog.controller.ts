import type { Request, Response } from "express";
import { matchedData } from "express-validator";
import {
  createMuhurt, createPuja, deleteAartiAudio, deleteMuhurt, findAartiAudio, findMuhurts, findPujas,
  saveAartiAudio, updateMuhurt, updatePuja,
} from "../DAO/catalog.dao.js";
import { findUsersByRole } from "../DAO/user.dao.js";
import { removeAudio, storeAudio } from "../services/audio.service.js";
import type { AartiId, Muhurt, MuhurtInput, Puja, PujaInput } from "../types/catalog.js";
import type { SignupRole } from "../types/user.js";
import { AppError } from "../utils/AppError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { toPublicUser } from "./auth.controller.js";

const DAY_MS = 24 * 60 * 60 * 1000;
/** How long a past muhurt is still sent. */
const PAST_DAYS = 60;

const toPuja = ({ _id, name, active }: Puja) => ({ id: _id.toString(), name, active });
const toMuhurt = ({ _id, kind, date, from, to, note }: Muhurt) => ({ id: _id.toString(), kind, date, from, to, note });

/** Returns the value, or fails with 404 when the record is gone. */
function found<T>(value: T | null): T {
  if (value === null) throw new AppError(404, "Not found");
  return value;
}

/** GET /pujas: every puja; hidden ones have `active: false`. */
export const getPujas = asyncHandler(async (_req: Request, res: Response) => {
  sendSuccess(res, 200, "Pujas", (await findPujas()).map(toPuja));
});

/** POST /pujas (admin). 409 when the name is already there. */
export const postPuja = asyncHandler(async (req: Request, res: Response) => {
  const { name } = matchedData<{ name: string }>(req, { locations: ["body"] });
  sendSuccess(res, 201, "Puja added", toPuja(await createPuja(name)));
});

/** PATCH /pujas/:id (admin): new name, or hide and show. */
export const patchPuja = asyncHandler(async (req: Request, res: Response) => {
  const input = matchedData<PujaInput>(req, { locations: ["body"] });
  sendSuccess(res, 200, "Puja saved", toPuja(found(await updatePuja(String(req.params.id), input))));
});

/** GET /muhurts: recent and coming ones, earliest first. */
export const getMuhurts = asyncHandler(async (_req: Request, res: Response) => {
  const from = new Date(Date.now() - PAST_DAYS * DAY_MS).toISOString().slice(0, 10);
  sendSuccess(res, 200, "Muhurts", (await findMuhurts(from)).map(toMuhurt));
});

/** POST /muhurts (admin). */
export const postMuhurt = asyncHandler(async (req: Request, res: Response) => {
  const input = matchedData<MuhurtInput>(req, { locations: ["body"] });
  sendSuccess(res, 201, "Muhurt added", toMuhurt(await createMuhurt(input)));
});

/** PUT /muhurts/:id (admin). */
export const putMuhurt = asyncHandler(async (req: Request, res: Response) => {
  const input = matchedData<MuhurtInput>(req, { locations: ["body"] });
  sendSuccess(res, 200, "Muhurt saved", toMuhurt(found(await updateMuhurt(String(req.params.id), input))));
});

/** DELETE /muhurts/:id (admin). */
export const removeMuhurt = asyncHandler(async (req: Request, res: Response) => {
  found((await deleteMuhurt(String(req.params.id))) || null);
  sendSuccess(res, 200, "Muhurt deleted", null);
});

/** GET /aarti-audio: `{ [aartiId]: file }` for the aartis that have a recording. */
export const getAartiAudio = asyncHandler(async (_req: Request, res: Response) => {
  const list = await findAartiAudio();
  sendSuccess(res, 200, "Aarti audio", Object.fromEntries(list.map(({ _id, file }) => [_id, file])));
});

/** PUT /aarti-audio/:id (admin). The body is the MP3 or M4A file itself. */
export const putAartiAudio = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as AartiId;
  const file = Buffer.isBuffer(req.body) ? await storeAudio(id, req.body) : null;
  if (!file) throw new AppError(415, "Send an MP3 or M4A file");
  await removeAudio(await saveAartiAudio(id, file));
  sendSuccess(res, 200, "Recording saved", { file });
});

/** DELETE /aarti-audio/:id (admin). */
export const removeAartiAudio = asyncHandler(async (req: Request, res: Response) => {
  await removeAudio(await deleteAartiAudio(req.params.id as AartiId));
  sendSuccess(res, 200, "Recording deleted", null);
});

/** GET /users?role= (admin): people of one role, newest first. */
export const getUsers = asyncHandler(async (req: Request, res: Response) => {
  sendSuccess(res, 200, "Users", (await findUsersByRole(req.query.role as SignupRole)).map(toPublicUser));
});
