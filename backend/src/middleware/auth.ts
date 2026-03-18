import { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'

export interface JwtPayload {
  userId: string
  email: string
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload
    }
  }
}

/**
 * JWT authentication middleware. Reads the access token from the httpOnly
 * cookie set at login. Verifies the token and attaches the decoded payload
 * to req.user. Returns 401 if the token is missing or invalid.
 *
 * Tokens are never stored in localStorage — httpOnly cookies only.
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const token = req.cookies?.access_token as string | undefined

  if (!token) {
    res.status(401).json({ success: false, error: 'Authentication required', details: [] })
    return
  }

  const secret = process.env.JWT_SECRET
  if (!secret) {
    // Configuration error — fail loudly so it is caught immediately
    throw new Error('JWT_SECRET environment variable is not configured')
  }

  try {
    const payload = jwt.verify(token, secret) as JwtPayload
    req.user = payload
    next()
  } catch {
    res.status(401).json({ success: false, error: 'Invalid or expired token', details: [] })
  }
}
