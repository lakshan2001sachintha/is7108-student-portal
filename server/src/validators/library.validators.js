import { body, param, query } from 'express-validator'

export const searchBooksRules = [
  query('keyword').optional().trim()
    .isLength({ min: 2, max: 50 }).withMessage('Search keyword must be 2 to 50 characters'),
  query('category').optional().trim()
    .isLength({ max: 50 }).withMessage('Category is too long'),
]

export const reserveBookRules = [
  body('bookId').trim().toUpperCase()
    .notEmpty().withMessage('bookId is required').bail()
    .matches(/^B\d{3}$/).withMessage('bookId must look like B001'),
]

export const reservationIdRules = [
  param('reservationId').trim().toUpperCase()
    .matches(/^R\d{4,}$/).withMessage('reservationId must look like R1001'),
]
