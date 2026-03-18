import { Response } from 'express'

/**
 * Sends a standardised success response matching the Mantra API contract.
 * { "success": true, "data": {}, "message": "" }
 */
export function successResponse(
  res: Response,
  data: unknown,
  message = '',
  statusCode = 200,
): void {
  res.status(statusCode).json({ success: true, data, message })
}

/**
 * Sends a standardised error response matching the Mantra API contract.
 * { "success": false, "error": "", "details": [] }
 */
export function errorResponse(
  res: Response,
  error: string,
  details: string[] = [],
  statusCode = 400,
): void {
  res.status(statusCode).json({ success: false, error, details })
}
