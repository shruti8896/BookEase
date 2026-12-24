import { ZodError } from 'zod'
import { env } from '../config/env.js'
import { ApiError } from '../utils/ApiError.js'

// Turns any error into the standard JSON shape:
//   { success: false, message: "...", errors: [ { field, message } ] }
// Express 5 sends errors thrown in async route handlers here automatically.
// It must have 4 parameters so Express recognises it as an error handler.
export function errorHandler(error, req, res, next) {
  let statusCode = 500
  let message = 'Something went wrong. Please try again later.'
  let errors = []

  if (error instanceof ApiError) {
    statusCode = error.statusCode
    message = error.message
    errors = error.errors
  } else if (error instanceof ZodError) {
    // Invalid request data
    statusCode = 400
    message = 'Validation failed'
    errors = error.issues.map((issue) => ({ field: issue.path.join('.'), message: issue.message }))
  } else if (error.type === 'entity.parse.failed') {
    // Body was not valid JSON
    statusCode = 400
    message = 'Request body must be valid JSON'
  } else if (error.type === 'entity.too.large') {
    statusCode = 413
    message = 'Request body is too large'
  } else if (error.name === 'CastError') {
    // e.g. an invalid MongoDB ObjectId in the URL
    statusCode = 400
    message = 'Invalid ID format'
  } else if (error.code === 11000) {
    // Duplicate value for a unique index
    statusCode = 409
    message = 'This record already exists'
  }

  // Unexpected errors: log details on the server only.
  if (statusCode >= 500) {
    console.error(env.isProduction ? error.message : error)
  }

  res.status(statusCode).json({ success: false, message, errors })
}
