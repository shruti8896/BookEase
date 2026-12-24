// An error with an HTTP status code. Throw it from controllers, e.g.:
//   throw new ApiError(404, 'Service not found')
// The central error handler turns it into a JSON response.
export class ApiError extends Error {
  constructor(statusCode, message, errors = []) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.errors = errors // optional list like [{ field: 'email', message: 'Invalid email' }]
  }
}
