import { type Request, type Response, type NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import * as authService from '../services/auth.service'
import { registerSchema, loginSchema } from '../validators/auth.validators'
import { successResponse } from '../utils/api-response'
import type { AppError } from '../middleware/error-handler'

function signAndSetCookie(res: Response, userId: string, email: string): void {
  const secret = process.env.JWT_SECRET
  if (!secret) throw new Error('JWT_SECRET environment variable is not configured')

  const token = jwt.sign({ userId, email }, secret, { expiresIn: '15m' })
  res.cookie('access_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 15 * 60 * 1000,
  })
}

/**
 * POST /auth/register
 */
export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = registerSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(422).json({ success: false, error: 'Validation failed', details: parsed.error.issues.map((i) => i.message) })
      return
    }

    const { email, password, fullName } = parsed.data
    const user = await authService.register(email, password, fullName)
    signAndSetCookie(res, user.id, user.email)
    successResponse(res, user, 'Account created successfully', 201)
  } catch (err) {
    next(err)
  }
}

/**
 * POST /auth/login
 */
export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = loginSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(422).json({ success: false, error: 'Validation failed', details: parsed.error.issues.map((i) => i.message) })
      return
    }

    const { email, password } = parsed.data
    const user = await authService.login(email, password)
    signAndSetCookie(res, user.id, user.email)
    successResponse(res, user, 'Login successful')
  } catch (err) {
    next(err)
  }
}

/**
 * POST /auth/logout
 */
export function logout(_req: Request, res: Response): void {
  res.clearCookie('access_token')
  successResponse(res, null, 'Logged out successfully')
}

/**
 * GET /auth/me — requires authenticate middleware
 */
export function me(req: Request, res: Response): void {
  successResponse(res, req.user)
}

// Satisfy TS — AppError is used indirectly via next(err)
export type { AppError }
