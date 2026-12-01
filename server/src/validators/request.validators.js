import { body, query } from 'express-validator'
import { REQUEST_TYPES, REQUEST_STATUSES, DELIVERY_METHODS } from '../constants.js'
import { idParam } from './common.validators.js'

export const createRequestRules = [
  body('type')
    .isIn(REQUEST_TYPES).withMessage(`Request type must be one of: ${REQUEST_TYPES.join(', ')}`),
  body('reason').trim()
    .notEmpty().withMessage('Reason is required').bail()
    .isLength({ min: 10, max: 500 }).withMessage('Reason must be 10 to 500 characters'),
  body('copies').optional()
    .isInt({ min: 1, max: 5 }).withMessage('Number of copies must be between 1 and 5').toInt(),
  body('deliveryMethod').optional()
    .isIn(DELIVERY_METHODS).withMessage(`Delivery method must be one of: ${DELIVERY_METHODS.join(', ')}`),
]

export const listRequestRules = [
  query('status').optional()
    .isIn(REQUEST_STATUSES).withMessage(`Status must be one of: ${REQUEST_STATUSES.join(', ')}`),
]

export const updateStatusRules = [
  idParam(),
  body('status')
    .isIn(REQUEST_STATUSES).withMessage(`Status must be one of: ${REQUEST_STATUSES.join(', ')}`),
  body('adminNote').optional().trim()
    .isLength({ max: 300 }).withMessage('Note must be at most 300 characters'),
  body('adminNote')
    .if(body('status').equals('Rejected'))
    .notEmpty().withMessage('Please give a reason when rejecting a request'),
]

export const requestIdRules = [idParam()]
