import { body } from 'express-validator';

export const registerValidator = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.'),
  body('password')
    .isLength({ min: 8, max: 128 })
    .withMessage('Password must be at least 8 characters long.'),
  body('role')
    .optional()
    .isIn(['student', 'company', 'university'])
    .withMessage('Public registration supports student, company, or university roles only.'),
];

export const adminSetupValidator = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Admin name is required.'),
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid admin email is required.'),
  body('password').isLength({ min: 10, max: 128 }).withMessage('Admin password must be at least 10 characters.'),
  body('setupKey').trim().notEmpty().withMessage('ADMIN_SETUP_KEY is required.'),
];

export const loginValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.'),
  body('password').notEmpty().withMessage('Password is required.'),
];

export const forgotPasswordValidator = [
  body('email').trim().isEmail().normalizeEmail().withMessage('Valid email is required.'),
];

export const resetPasswordValidator = [
  body('token').trim().notEmpty().withMessage('Reset token is required.'),
  body('password').isLength({ min: 8, max: 128 }).withMessage('New password must be at least 8 characters.'),
];

export const verifyEmailValidator = [
  body('token').trim().notEmpty().withMessage('Verification token is required.'),
];
