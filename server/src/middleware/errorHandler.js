import { AppError } from '../utils/AppError.js'

// 404 for any /api route that does not exist
export function notFound(req, res, next) {
  next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`))
}

// Every error ends up here and is returned as: { success: false, message, errors? }
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  // Invalid JSON in the request body
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ success: false, message: 'Request body is not valid JSON' })
  }

  const status = err.statusCode || 500
  if (status >= 500) console.error(err)

  const body = {
    success: false,
    message: status >= 500 && !(err instanceof AppError) ? 'Internal server error' : err.message,
  }
  if (err.errors) body.errors = err.errors
  if (err.soap) body.soap = err.soap // raw SOAP Fault XML for the developer view
  res.status(status).json(body)
}
