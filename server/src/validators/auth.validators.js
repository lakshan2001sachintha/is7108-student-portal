import { body } from 'express-validator'

export const loginRules = [
  body('email').trim().notEmpty().withMessage('Email is required').bail()
    .isEmail().withMessage('Email is not valid').normalizeEmail({ gmail_remove_dots: false }),
  body('password').notEmpty().withMessage('Password is required'),
]

export const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword').isLength({ min: 6 }).withMessage('New password must be at least 6 characters'),
]
