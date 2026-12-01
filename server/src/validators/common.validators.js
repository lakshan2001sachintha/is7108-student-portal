import { param } from 'express-validator'

export const idParam = (name = 'id') =>
  param(name).isInt({ min: 1 }).withMessage(`${name} must be a positive number`).toInt()
