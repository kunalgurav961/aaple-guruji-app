import { body, type ValidationChain } from "express-validator";

// Keep dots in Gmail addresses so the stored email matches what the user typed.
const EMAIL_NORMALIZE = { gmail_remove_dots: false } as const;
const LOGIN_MESSAGE = "Invalid email or password";

/**
 * Validation chain for POST /auth/register.
 * name: trimmed, 2-50 chars. email: valid and normalized.
 * password: 8-72 chars (bcrypt only uses the first 72 bytes) with a letter and a number.
 */
export const registerValidator: ValidationChain[] = [
  body("name")
    .isString().withMessage("Name is required").bail()
    .trim()
    .notEmpty().withMessage("Name is required").bail()
    .isLength({ min: 2, max: 50 }).withMessage("Name must be between 2 and 50 characters"),
  body("email")
    .isString().withMessage("Email is required").bail()
    .trim()
    .notEmpty().withMessage("Email is required").bail()
    .isEmail().withMessage("Enter a valid email address").bail()
    .normalizeEmail(EMAIL_NORMALIZE),
  body("password")
    .isString().withMessage("Password is required").bail()
    .notEmpty().withMessage("Password is required").bail()
    .isLength({ min: 8, max: 72 }).withMessage("Password must be between 8 and 72 characters").bail()
    .matches(/[A-Za-z]/).withMessage("Password must contain at least one letter")
    .matches(/\d/).withMessage("Password must contain at least one number"),
];

/**
 * Validation chain for POST /auth/login.
 * Uses one generic message so the response doesn't reveal which credential was wrong.
 */
export const loginValidator: ValidationChain[] = [
  body("email")
    .isString().withMessage(LOGIN_MESSAGE).bail()
    .trim()
    .isEmail().withMessage(LOGIN_MESSAGE).bail()
    .normalizeEmail(EMAIL_NORMALIZE),
  body("password")
    .isString().withMessage(LOGIN_MESSAGE).bail()
    .notEmpty().withMessage(LOGIN_MESSAGE),
];
