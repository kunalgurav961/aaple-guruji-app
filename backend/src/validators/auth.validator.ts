import { body, type ValidationChain } from "express-validator";
import { SIGNUP_ROLES } from "../types/user.js";

/** A required guruji field, skipped for a yajman. */
const forGuruji = (field: string): ValidationChain => body(field).if(body("role").equals("guruji"));

/** Validation chain for PUT /auth/profile. */
export const profileValidator: ValidationChain[] = [
  body("role").isString().bail().isIn([...SIGNUP_ROLES]).withMessage("Choose guruji or yajman"),
  body("name").isString().trim().isLength({ min: 2, max: 80 }).withMessage("Name is required"),
  body("mobile").isString().bail().matches(/^[6-9]\d{9}$/).withMessage("Invalid mobile number"),
  forGuruji("city").isString().trim().isLength({ min: 2, max: 200 }).withMessage("City is required"),
  forGuruji("areas").isString().trim().isLength({ min: 2, max: 300 }).withMessage("Areas are required"),
  forGuruji("experience").isInt({ min: 0, max: 80 }).withMessage("Invalid experience").toInt(),
  forGuruji("pujas").isArray({ min: 1, max: 100 }).withMessage("Choose at least one puja"),
  forGuruji("pujas.*").isString().trim().isLength({ min: 1, max: 60 }),
];
