// An error with an HTTP status code that is sent to the client as JSON
export class AppError extends Error {
  constructor(statusCode, message, errors) {
    super(message)
    this.statusCode = statusCode
    this.errors = errors
  }
}
