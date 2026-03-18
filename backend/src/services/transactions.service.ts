import { pool } from '../db/pool'
import type { Transaction } from '../types/transaction.types'
import type { AppError } from '../middleware/error-handler'
import type {
  CreateTransactionBody,
  UpdateTransactionBody,
  ListTransactionsQuery,
} from '../validators/transactions.validators'

function mapTransaction(row: Record<string, unknown>): Transaction {
  const t: Transaction = {
    id: row.id as string,
    userId: row.user_id as string,
    categoryId: row.category_id as string,
    type: row.type as 'income' | 'expense',
    amountPence: row.amount_pence as number,
    currency: row.currency as string,
    description: row.description as string,
    transactionDate: row.transaction_date as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }
  if (row.notes) t.notes = row.notes as string
  if (row.category_name) {
    t.category = {
      id: row.category_id as string,
      userId: row.user_id as string,
      name: row.category_name as string,
      type: row.category_type as 'income' | 'expense',
      colour: row.category_colour as string,
      icon: row.category_icon as string,
      isSystem: row.category_is_system as boolean,
      createdAt: row.category_created_at as string,
      updatedAt: row.category_updated_at as string,
    }
  }
  return t
}

function notFoundError(): AppError {
  const err: AppError = new Error('Transaction not found')
  err.statusCode = 404
  return err
}

/**
 * Returns a paginated, filtered list of transactions for a user.
 */
export async function list(
  userId: string,
  query: ListTransactionsQuery,
): Promise<{ transactions: Transaction[]; total: number; page: number; limit: number }> {
  const { page, limit, type, categoryId, from, to, search } = query
  const offset = (page - 1) * limit

  const conditions: string[] = ['t.user_id = $1', 't.deleted_at IS NULL']
  const params: unknown[] = [userId]
  let idx = 2

  if (type) { conditions.push(`t.type = $${idx++}`); params.push(type) }
  if (categoryId) { conditions.push(`t.category_id = $${idx++}`); params.push(categoryId) }
  if (from) { conditions.push(`t.transaction_date >= $${idx++}`); params.push(from) }
  if (to) { conditions.push(`t.transaction_date <= $${idx++}`); params.push(to) }
  if (search) { conditions.push(`t.description ILIKE $${idx++}`); params.push(`%${search}%`) }

  const where = conditions.join(' AND ')

  const countResult = await pool.query(
    `SELECT COUNT(*) FROM transactions t WHERE ${where}`,
    params,
  )
  const total = parseInt((countResult.rows[0] as Record<string, unknown>).count as string, 10)

  const dataResult = await pool.query(
    `SELECT
       t.id, t.user_id, t.category_id, t.type, t.amount_pence, t.currency,
       t.description, t.notes, t.transaction_date, t.created_at, t.updated_at,
       c.name AS category_name, c.type AS category_type, c.colour AS category_colour,
       c.icon AS category_icon, c.is_system AS category_is_system,
       c.created_at AS category_created_at, c.updated_at AS category_updated_at
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE ${where}
     ORDER BY t.transaction_date DESC, t.created_at DESC
     LIMIT $${idx++} OFFSET $${idx++}`,
    [...params, limit, offset],
  )

  return {
    transactions: (dataResult.rows as Record<string, unknown>[]).map(mapTransaction),
    total,
    page,
    limit,
  }
}

/**
 * Returns a single transaction belonging to a user, with its category.
 */
export async function findByIdAndUser(id: string, userId: string): Promise<Transaction> {
  const result = await pool.query(
    `SELECT
       t.id, t.user_id, t.category_id, t.type, t.amount_pence, t.currency,
       t.description, t.notes, t.transaction_date, t.created_at, t.updated_at,
       c.name AS category_name, c.type AS category_type, c.colour AS category_colour,
       c.icon AS category_icon, c.is_system AS category_is_system,
       c.created_at AS category_created_at, c.updated_at AS category_updated_at
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE t.id = $1 AND t.user_id = $2 AND t.deleted_at IS NULL`,
    [id, userId],
  )
  if (result.rowCount === 0) throw notFoundError()
  return mapTransaction(result.rows[0] as Record<string, unknown>)
}

/**
 * Creates a new transaction after verifying the category belongs to the user.
 */
export async function create(userId: string, data: CreateTransactionBody): Promise<Transaction> {
  const catCheck = await pool.query(
    'SELECT id FROM categories WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
    [data.categoryId, userId],
  )
  if (catCheck.rowCount === 0) {
    const err: AppError = new Error('Category not found')
    err.statusCode = 404
    throw err
  }

  const result = await pool.query(
    `INSERT INTO transactions
       (user_id, category_id, type, amount_pence, currency, description, notes, transaction_date)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
     RETURNING id`,
    [userId, data.categoryId, data.type, data.amountPence, data.currency, data.description, data.notes ?? null, data.transactionDate],
  )

  const id = (result.rows[0] as Record<string, unknown>).id as string
  return findByIdAndUser(id, userId)
}

/**
 * Updates a transaction. Only updates provided fields.
 */
export async function update(id: string, userId: string, data: UpdateTransactionBody): Promise<Transaction> {
  await findByIdAndUser(id, userId)

  if (data.categoryId) {
    const catCheck = await pool.query(
      'SELECT id FROM categories WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL',
      [data.categoryId, userId],
    )
    if (catCheck.rowCount === 0) {
      const err: AppError = new Error('Category not found')
      err.statusCode = 404
      throw err
    }
  }

  const fields: string[] = []
  const values: unknown[] = []
  let idx = 1

  if (data.categoryId !== undefined) { fields.push(`category_id = $${idx++}`); values.push(data.categoryId) }
  if (data.type !== undefined) { fields.push(`type = $${idx++}`); values.push(data.type) }
  if (data.amountPence !== undefined) { fields.push(`amount_pence = $${idx++}`); values.push(data.amountPence) }
  if (data.currency !== undefined) { fields.push(`currency = $${idx++}`); values.push(data.currency) }
  if (data.description !== undefined) { fields.push(`description = $${idx++}`); values.push(data.description) }
  if (data.notes !== undefined) { fields.push(`notes = $${idx++}`); values.push(data.notes) }
  if (data.transactionDate !== undefined) { fields.push(`transaction_date = $${idx++}`); values.push(data.transactionDate) }

  if (fields.length === 0) return findByIdAndUser(id, userId)

  fields.push(`updated_at = NOW()`)
  values.push(id, userId)

  await pool.query(
    `UPDATE transactions SET ${fields.join(', ')}
     WHERE id = $${idx++} AND user_id = $${idx++} AND deleted_at IS NULL`,
    values,
  )

  return findByIdAndUser(id, userId)
}

/**
 * Soft-deletes a transaction.
 */
export async function softDelete(id: string, userId: string): Promise<void> {
  const result = await pool.query(
    `UPDATE transactions SET deleted_at = NOW(), updated_at = NOW()
     WHERE id = $1 AND user_id = $2 AND deleted_at IS NULL`,
    [id, userId],
  )
  if (result.rowCount === 0) throw notFoundError()
}
