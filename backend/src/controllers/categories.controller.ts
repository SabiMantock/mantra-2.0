import { type Request, type Response, type NextFunction } from 'express'
import * as categoriesService from '../services/categories.service'
import { createCategorySchema, updateCategorySchema } from '../validators/categories.validators'
import { successResponse } from '../utils/api-response'

/**
 * GET /categories
 */
export async function list(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const categories = await categoriesService.findAllByUser(req.user!.userId)
    successResponse(res, categories)
  } catch (err) {
    next(err)
  }
}

/**
 * POST /categories
 */
export async function create(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = createCategorySchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(422).json({ success: false, error: 'Validation failed', details: parsed.error.issues.map((i) => i.message) })
      return
    }
    const category = await categoriesService.create(req.user!.userId, parsed.data)
    successResponse(res, category, 'Category created', 201)
  } catch (err) {
    next(err)
  }
}

/**
 * PUT /categories/:id
 */
export async function update(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const parsed = updateCategorySchema.safeParse(req.body)
    if (!parsed.success) {
      res.status(422).json({ success: false, error: 'Validation failed', details: parsed.error.issues.map((i) => i.message) })
      return
    }
    const category = await categoriesService.update(req.params.id, req.user!.userId, parsed.data)
    successResponse(res, category)
  } catch (err) {
    next(err)
  }
}

/**
 * DELETE /categories/:id
 */
export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    await categoriesService.softDelete(req.params.id, req.user!.userId)
    successResponse(res, null, 'Category deleted')
  } catch (err) {
    next(err)
  }
}
