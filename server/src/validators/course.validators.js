import { body, query } from 'express-validator'
import { idParam } from './common.validators.js'

function courseRules({ optional }) {
  const field = (name) => (optional ? body(name).optional() : body(name))

  return [
    field('code').trim().toUpperCase()
      .notEmpty().withMessage('Course code is required').bail()
      .matches(/^[A-Z]{2,3} \d{4}$/).withMessage('Course code must look like IS 7108'),
    field('title').trim()
      .notEmpty().withMessage('Title is required').bail()
      .isLength({ min: 3, max: 100 }).withMessage('Title must be 3 to 100 characters'),
    body('description').optional().trim()
      .isLength({ max: 500 }).withMessage('Description must be at most 500 characters'),
    field('credits')
      .isInt({ min: 1, max: 4 }).withMessage('Credits must be between 1 and 4').toInt(),
    field('lecturer').trim()
      .notEmpty().withMessage('Lecturer is required').bail()
      .isLength({ max: 100 }).withMessage('Lecturer must be at most 100 characters'),
    field('semester').trim()
      .notEmpty().withMessage('Semester is required'),
    field('schedule').trim()
      .notEmpty().withMessage('Schedule is required'),
    field('capacity')
      .isInt({ min: 1, max: 500 }).withMessage('Capacity must be between 1 and 500').toInt(),
  ]
}

export const listCourseRules = [
  query('search').optional().isString().isLength({ max: 50 }).withMessage('Search text is too long'),
]
export const createCourseRules = courseRules({ optional: false })
export const updateCourseRules = [idParam(), ...courseRules({ optional: true })]
export const courseIdRules = [idParam()]
