import { query } from 'express-validator'

export const auditQueryRules = [
  query('search')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Search must be at most 100 characters'),
  query('action')
    .optional()
    .isIn(['CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'REJECT'])
    .withMessage('Action must be CREATE, UPDATE, DELETE, APPROVE or REJECT'),
  query('resource')
    .optional()
    .isIn(['Course', 'Student', 'Request'])
    .withMessage('Resource must be Course, Student or Request'),
]
