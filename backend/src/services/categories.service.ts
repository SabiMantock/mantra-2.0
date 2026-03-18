import { pool } from '../db/pool'
import type { Category } from '../types/category.types'
import type { AppError } from '../middleware/error-handler'
import type { CreateCategoryBody, UpdateCategoryBody } from '../validators/categories.validators'

function mapCategory(row: Record<string, unknown>): Category {
  return {
    id: row.id as string,
    userId: row.user_id as string,
    name: row.name as string,
    type: row.type as 'income' | 'expense',
    colour: row.colour as string,
    icon: row.icon as string,
    isSystem: row.is_system as boolean,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }
}

function notFoundError(): AppError {
  const err: AppError = new Error('Category not found')
  err.statusCode = 404
  return err
}

function forbiddenError(): AppError {
  const err: AppError = new Error('System categories cannot be modified')
  err.statusCode = 403
  return err
}

/**
 * Returns all non-deleted categories for a user, system categories first.
 */
export async function findAllByUser(userId: string): Promise<Category[]> {
  const result = await pool.query(
    `SELECT id, user_id, name, type, colour, icon, is_system, created_at, updated_at
     FROM categories
     WHERE user_id = $1 AND deleted_at IS NULL
     ORDER BY is_system DESC, name ASC`,
    [userId],
  )
  return (result.rows as Record<string, unknown>[]).map(mapCategory)
}

/**
 * Returns a single category belonging to the user, or throws 404.
 */
export async function findByIdAndUser(id: string, userId: string): Promise<Category> {
  const result = await pool.query(
    `SELECT id, user_id, name, type, colour, icon, is_system, created_at, updated_at
     FROM categories
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
    [id, userId],
  )
  if (result.rowCount === 0) throw notFoundError()
  return mapCategory(result.rows[0] as Record<string, unknown>)
}

/**
 * Creates a new user-defined category.
 */
export async function create(userId: string, data: CreateCategoryBody): Promise<Category> {
  const result = await pool.query(
    `INSERT INTO categories (user_id, name, type, colour, icon, is_system)
     VALUES ($1, $2, $3, $4, $5, false)
     RETURNING id, user_id, name, type, colour, icon, is_system, created_at, updated_at`,
    [userId, data.name, data.type, data.colour, data.icon],
  )
  return mapCategory(result.rows[0] as Record<string, unknown>)
}

/**
 * Updates a user-defined category. Throws 403 for system categories.
 */
export async function update(id: string, userId: string, data: UpdateCategoryBody): Promise<Category> {
  const existing = await findByIdAndUser(id, userId)
  if (existing.isSystem) throw forbiddenError()

  const fields: string[] = []
  const values: unknown[] = []
  let idx = 1

  if (data.name !== undefined) { fields.push(`name = $${idx++}`); values.push(data.name) }
  if (data.type !== undefined) { fields.push(`type = $${idx++}`); values.push(data.type) }
  if (data.colour !== undefined) { fields.push(`colour = $${idx++}`); values.push(data.colour) }
  if (data.icon !== undefined) { fields.push(`icon = $${idx++}`); values.push(data.icon) }

  if (fields.length === 0) return existing

  fields.push(`updated_at = NOW()`)
  values.push(id, userId)

  const result = await pool.query(
    `UPDATE categories SET ${fields.join(', ')}
     WHERE id = $${idx++} AND user_id = $${idx++} AND deleted_at IS NULL
     RETURNING id, user_id, name, type, colour, icon, is_system, created_at, updated_at`,
    values,
  )

  if (result.rowCount === 0) throw notFoundError()
  return mapCategory(result.rows[0] as Record<string, unknown>)
}

/**
 * Soft-deletes a user-defined category. Throws 403 for system categories.
 */
export async function softDelete(id: string, userId: string): Promise<void> {
  const existing = await findByIdAndUser(id, userId)
  if (existing.isSystem) throw forbiddenError()

  const result = await pool.query(
    `UPDATE categories SET deleted_at = NOW(), updated_at = NOW()
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
    [id, userId],
  )
  if (result.rowCount === 0) throw notFoundError()
}
