import { body } from 'express-validator'
import { FACULTIES, STUDENT_STATUSES } from '../constants.js'
import { idParam } from './common.validators.js'

// Builds the rules. For updates every field is optional, but must be valid if sent.
function studentRules({ optional }) {
  const field = (name) => (optional ? body(name).optional() : body(name))

  return [
    field('regNo').trim().toUpperCase()
      .notEmpty().withMessage('Registration number is required').bail()
      .matches(/^\d{2}[A-Z]{3}\d{4}$/).withMessage('Registration number must look like 21CIS0012'),
    field('name').trim()
      .notEmpty().withMessage('Name is required').bail()
      .isLength({ min: 3, max: 100 }).withMessage('Name must be 3 to 100 characters').bail()
      .matches(/^[A-Za-z .'-]+$/).withMessage('Name can only contain letters, spaces and . \' -'),
    field('email').trim()
      .notEmpty().withMessage('Email is required').bail()
      .isEmail().withMessage('Email is not valid').normalizeEmail({ gmail_remove_dots: false }),
    field('faculty')
      .isIn(FACULTIES).withMessage(`Faculty must be one of: ${FACULTIES.join(', ')}`),
    field('degree').trim()
      .notEmpty().withMessage('Degree programme is required').bail()
      .isLength({ max: 120 }).withMessage('Degree programme must be at most 120 characters'),
    field('year')
      .isInt({ min: 1, max: 4 }).withMessage('Year must be between 1 and 4').toInt(),
    field('phone').trim()
      .notEmpty().withMessage('Phone number is required').bail()
      .matches(/^0\d{9}$/).withMessage('Phone number must have 10 digits and start with 0'),
    body('address').optional().trim()
      .isLength({ max: 200 }).withMessage('Address must be at most 200 characters'),
    body('status').optional()
      .isIn(STUDENT_STATUSES).withMessage(`Status must be one of: ${STUDENT_STATUSES.join(', ')}`),
  ]
}

export const createStudentRules = studentRules({ optional: false })
export const updateStudentRules = [idParam(), ...studentRules({ optional: true })]
export const studentIdRules = [idParam()]
