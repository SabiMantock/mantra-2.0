import { type Request, type Response, type NextFunction } from 'express'
import * as transactionsService from '../services/transactions.service'
import {
  createTransactionSchema,
  updateTransactionSchema,
  listTransactionsSchema,
} from '../validators/transactions.validators'
import { successResponse } from '../utils/api-response'

/**
 * GET /transactions
 */
export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = listTransactionsSchema.safeParse(req.query)
    if (!parsed.success) {
      res.status(422).json({ success: false, error: 'Validation failed', details: parsed.error.issues.map((i) => i.message) })
      return
    }
    const result = await transactionsService.list(req.user!.userId, parsed.data)
    successResponse(res, result)
  } catch (err) {
    next(err)
  }
}

/**
 * POST /transactions
 */
export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = createTransactionSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(422).json({ success: false, error: 'Validation failed', details: parsed.error.issues.map((i) => i.message) })
      return
    }
    const transaction = await transactionsService.create(req.user!.userId, parsed.data)
    successResponse(res, transaction, 'Transaction created', 201)
  } catch (err) {
    next(err)
  }
}

/**
 * GET /transactions/:id
 */
export async function getOne(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const transaction = await transactionsService.findByIdAndUser(req.params.id, req.user!.userId)
    successResponse(res, transaction)
  } catch (err) {
    next(err)
  }
}

/**
 * PUT /transactions/:id
 */
export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = updateTransactionSchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(422).json({ success: false, error: 'Validation failed', details: parsed.error.issues.map((i) => i.message) })
      return
    }
    const transaction = await transactionsService.update(req.params.id, req.user!.userId, parsed.data)
    successResponse(res, transaction)
  } catch (err) {
    next(err)
  }
}

/**
 * DELETE /transactions/:id
 */
export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await transactionsService.softDelete(req.params.id, req.user!.userId)
    successResponse(res, null, 'Transaction deleted')
  } catch (err) {
    next(err)
  }
}
