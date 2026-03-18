import { type Request, type Response, type NextFunction } from 'express'
import * as dashboardService from '../services/dashboard.service'
import { successResponse } from '../utils/api-response'
import { z } from 'zod'

const dateRangeSchema = z.object({
  from: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  to: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
})

/** Returns the first day of the current month as YYYY-MM-DD. */
function currentMonthStart(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
}

/** Returns today as YYYY-MM-DD. */
function todayStr(): string {
  return new Date().toISOString().split('T')[0]
}

/**
 * GET /dashboard/summary
 */
export async function summary(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = dateRangeSchema.safeParse(req.query)
    if (!parsed.success) {
      res.status(422).json({ success: false, error: 'Validation failed', details: parsed.error.issues.map((i) => i.message) })
      return
    }
    const from = parsed.data.from ?? currentMonthStart()
    const to = parsed.data.to ?? todayStr()
    const data = await dashboardService.getSummary(req.user!.userId, from, to)
    successResponse(res, data)
  } catch (err) {
    next(err)
  }
}

/**
 * GET /dashboard/spending-by-category
 */
export async function spendingByCategory(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = dateRangeSchema.safeParse(req.query)
    if (!parsed.success) {
      res.status(422).json({ success: false, error: 'Validation failed', details: parsed.error.issues.map((i) => i.message) })
      return
    }
    const from = parsed.data.from ?? currentMonthStart()
    const to = parsed.data.to ?? todayStr()
    const data = await dashboardService.getSpendingByCategory(req.user!.userId, from, to)
    successResponse(res, data)
  } catch (err) {
    next(err)
  }
}
