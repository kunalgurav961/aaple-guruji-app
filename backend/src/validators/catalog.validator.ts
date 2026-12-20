import { body, param, query, type ValidationChain } from "express-validator";
import { AARTI_IDS } from "../types/catalog.js";
import { SIGNUP_ROLES } from "../types/user.js";

export const idValidator: ValidationChain[] = [param("id").isMongoId().withMessage("Unknown id")];

const pujaName = (): ValidationChain => body("name").isString().trim().isLength({ min: 2, max: 60 }).withMessage("Name is required");
export const newPujaValidator: ValidationChain[] = [pujaName()];
export const pujaValidator: ValidationChain[] = [
  ...idValidator,
  pujaName().optional(),
  body("active").optional().isBoolean({ strict: true }),
];

const time = (field: string): ValidationChain => body(field).isString().bail().matches(/^$|^([01]\d|2[0-3]):[0-5]\d$/);
export const muhurtValidator: ValidationChain[] = [
  body("kind").isString().trim().isLength({ min: 2, max: 60 }).withMessage("Kind is required"),
  body("date").isString().bail().isDate({ format: "YYYY-MM-DD", strictMode: true }).withMessage("Invalid date"),
  time("from"),
  time("to"),
  body("note").isString().trim().isLength({ max: 300 }),
];

export const aartiValidator: ValidationChain[] = [param("id").isIn([...AARTI_IDS]).withMessage("Unknown aarti")];
export const roleValidator: ValidationChain[] = [query("role").isString().bail().isIn([...SIGNUP_ROLES])];
