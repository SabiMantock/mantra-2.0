import { Request, Response, NextFunction } from 'express'
import { logger } from '../utils/logger'

export interface AppError extends Error {
  statusCode?: number
  details?: string[]
}

/**
 * Centralised Express error handler. Catches all errors bubbled up from
 * routes and controllers, strips internal details from the response payload,
 * and logs the full error internally via pino.
 */
export function errorHandler(
  err: AppError,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const statusCode = err.statusCode ?? 500

  // Log full error internally — never expose stack traces to clients
  logger.error({ err, statusCode }, 'Unhandled error')

  // For 5xx errors, hide internal details from the response
  const message = statusCode < 500 ? err.message : 'An unexpected error occurred'

  res.status(statusCode).json({
    success: false,
    error: message,
    details: err.details ?? [],
  })
}
