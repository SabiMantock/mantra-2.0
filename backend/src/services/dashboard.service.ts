import { pool } from '../db/pool'
import type { DashboardSummary, SpendingByCategory } from '../types/dashboard.types'

/**
 * Returns income/expense/net totals and transaction count for a date range.
 */
export async function getSummary(userId: string, from: string, to: string): Promise<DashboardSummary> {
  const result = await pool.query(
    `SELECT
       COALESCE(SUM(amount_pence) FILTER (WHERE type = 'income'), 0) AS total_income_pence,
       COALESCE(SUM(amount_pence) FILTER (WHERE type = 'expense'), 0) AS total_expenses_pence,
       COUNT(*) AS transaction_count
     FROM transactions
     WHERE user_id = $1
       AND transaction_date >= $2
       AND transaction_date <= $3
       AND deleted_at IS NULL`,
    [userId, from, to],
  )

  const row = result.rows[0] as Record<string, unknown>
  const totalIncomePence = parseInt(row.total_income_pence as string, 10)
  const totalExpensesPence = parseInt(row.total_expenses_pence as string, 10)

  return {
    totalIncomePence,
    totalExpensesPence,
    netPence: totalIncomePence - totalExpensesPence,
    transactionCount: parseInt(row.transaction_count as string, 10),
  }
}

/**
 * Returns expense totals grouped by category for a date range.
 * Includes percentage of total (0 when there are no expenses).
 */
export async function getSpendingByCategory(userId: string, from: string, to: string): Promise<SpendingByCategory[]> {
  const result = await pool.query(
    `SELECT
       c.id AS category_id,
       c.name AS category_name,
       c.colour,
       SUM(t.amount_pence) AS total_pence
     FROM transactions t
     JOIN categories c ON c.id = t.category_id
     WHERE t.user_id = $1
       AND t.type = 'expense'
       AND t.transaction_date >= $2
       AND t.transaction_date <= $3
       AND t.deleted_at IS NULL
     GROUP BY c.id, c.name, c.colour
     ORDER BY total_pence DESC`,
    [userId, from, to],
  )

  const rows = result.rows as Record<string, unknown>[]
  const grandTotal = rows.reduce((sum, row) => sum + parseInt(row.total_pence as string, 10), 0)

  return rows.map((row) => {
    const totalPence = parseInt(row.total_pence as string, 10)
    return {
      categoryId: row.category_id as string,
      categoryName: row.category_name as string,
      colour: row.colour as string,
      totalPence,
      percentageOfTotal: grandTotal > 0 ? Math.round((totalPence / grandTotal) * 10000) / 100 : 0,
    }
  })
}
