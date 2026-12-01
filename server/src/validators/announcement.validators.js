import { body, query } from 'express-validator'
import { ANNOUNCEMENT_CATEGORIES, ANNOUNCEMENT_PRIORITIES } from '../constants.js'
import { idParam } from './common.validators.js'

function announcementRules({ optional }) {
  const field = (name) => (optional ? body(name).optional() : body(name))

  return [
    field('title').trim()
      .notEmpty().withMessage('Title is required').bail()
      .isLength({ min: 5, max: 100 }).withMessage('Title must be 5 to 100 characters'),
    field('message').trim()
      .notEmpty().withMessage('Message is required').bail()
      .isLength({ min: 10, max: 2000 }).withMessage('Message must be 10 to 2000 characters'),
    field('category')
      .isIn(ANNOUNCEMENT_CATEGORIES)
      .withMessage(`Category must be one of: ${ANNOUNCEMENT_CATEGORIES.join(', ')}`),
    body('priority').optional()
      .isIn(ANNOUNCEMENT_PRIORITIES)
      .withMessage(`Priority must be one of: ${ANNOUNCEMENT_PRIORITIES.join(', ')}`),
  ]
}

export const listAnnouncementRules = [
  query('category').optional()
    .isIn(ANNOUNCEMENT_CATEGORIES).withMessage('Unknown category'),
  query('limit').optional()
    .isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
]
export const createAnnouncementRules = announcementRules({ optional: false })
export const updateAnnouncementRules = [idParam(), ...announcementRules({ optional: true })]
export const announcementIdRules = [idParam()]
