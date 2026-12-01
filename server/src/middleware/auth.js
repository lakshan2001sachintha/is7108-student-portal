import jwt from 'jsonwebtoken'
import { AppError } from '../utils/AppError.js'

// Checks the "Authorization: Bearer <token>" header and puts the user on req.user
export function authenticate(req, res, next) {
  const header = req.headers.authorization || ''
  const [scheme, token] = header.split(' ')

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'Authentication required. Please log in.'))
  }

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    next(new AppError(401, 'Session expired or invalid token. Please log in again.'))
  }
}

// Allows only the given roles, e.g. authorize('admin')
export function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user?.role)) {
      return next(new AppError(403, 'You do not have permission to perform this action'))
    }
    next()
  }
}
