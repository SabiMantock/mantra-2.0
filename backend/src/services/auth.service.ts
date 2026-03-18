import bcrypt from 'bcrypt'
import { pool } from '../db/pool'
import type { User } from '../types/user.types'
import type { AppError } from '../middleware/error-handler'

const SYSTEM_CATEGORIES = [
  { name: 'Salary', type: 'income', colour: '#10B981', icon: 'briefcase' },
  { name: 'Freelance', type: 'income', colour: '#10B981', icon: 'laptop' },
  { name: 'Investment', type: 'income', colour: '#10B981', icon: 'trending-up' },
  { name: 'Other Income', type: 'income', colour: '#10B981', icon: 'plus-circle' },
  { name: 'Housing', type: 'expense', colour: '#EF4444', icon: 'home' },
  { name: 'Food & Drink', type: 'expense', colour: '#EF4444', icon: 'utensils' },
  { name: 'Transport', type: 'expense', colour: '#EF4444', icon: 'car' },
  { name: 'Entertainment', type: 'expense', colour: '#EF4444', icon: 'tv' },
  { name: 'Healthcare', type: 'expense', colour: '#EF4444', icon: 'heart' },
  { name: 'Shopping', type: 'expense', colour: '#EF4444', icon: 'shopping-bag' },
  { name: 'Utilities', type: 'expense', colour: '#EF4444', icon: 'zap' },
  { name: 'Other', type: 'expense', colour: '#EF4444', icon: 'more-horizontal' },
] as const

function mapUser(row: Record<string, unknown>): User {
  return {
    id: row.id as string,
    email: row.email as string,
    fullName: row.full_name as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
  }
}

async function seedSystemCategories(client: { query: (sql: string, params: unknown[]) => Promise<unknown> }, userId: string): Promise<void> {
  for (const cat of SYSTEM_CATEGORIES) {
    await client.query(
      `INSERT INTO categories (user_id, name, type, colour, icon, is_system)
       VALUES ($1, $2, $3, $4, $5, true)`,
      [userId, cat.name, cat.type, cat.colour, cat.icon],
    )
  }
}

/**
 * Registers a new user, hashes their password, and seeds system categories.
 * Returns the created user without password_hash.
 */
export async function register(email: string, password: string, fullName: string): Promise<User> {
  const existing = await pool.query('SELECT id FROM users WHERE email = $1 AND deleted_at IS NULL', [email])
  if ((existing.rowCount ?? 0) > 0) {
    const err: AppError = new Error('An account with this email already exists')
    err.statusCode = 409
    throw err
  }

  const passwordHash = await bcrypt.hash(password, 10)

  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await client.query(
      `INSERT INTO users (email, password_hash, full_name)
       VALUES ($1, $2, $3)
       RETURNING id, email, full_name, created_at, updated_at`,
      [email, passwordHash, fullName],
    )
    const user = mapUser(result.rows[0] as Record<string, unknown>)
    await seedSystemCategories(client, user.id)
    await client.query('COMMIT')
    return user
  } catch (err) {
    await client.query('ROLLBACK')
    throw err
  } finally {
    client.release()
  }
}

/**
 * Verifies credentials and returns the user.
 * Throws 401 if email not found or password does not match.
 */
export async function login(email: string, password: string): Promise<User> {
  const result = await pool.query(
    'SELECT id, email, full_name, password_hash, created_at, updated_at FROM users WHERE email = $1 AND deleted_at IS NULL',
    [email],
  )

  if (result.rowCount === 0) {
    const err: AppError = new Error('Invalid email or password')
    err.statusCode = 401
    throw err
  }

  const row = result.rows[0] as Record<string, unknown>
  const valid = await bcrypt.compare(password, row.password_hash as string)

  if (!valid) {
    const err: AppError = new Error('Invalid email or password')
    err.statusCode = 401
    throw err
  }

  return mapUser(row)
}
