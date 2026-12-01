import { validationResult } from 'express-validator'
import { AppError } from '../utils/AppError.js'

// Runs after express-validator rules. Returns 400 with a list of field errors.
export function validate(req, res, next) {
  const result = validationResult(req)
  if (result.isEmpty()) return next()

  const errors = result.array({ onlyFirstError: true }).map((e) => ({
    field: e.path,
    message: e.msg,
  }))
  next(new AppError(400, 'Validation failed', errors))
}
