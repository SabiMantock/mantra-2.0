/**
 * Seed script — inserts realistic transactions for the current month.
 * Usage: npx ts-node scripts/seed-transactions.ts [email]
 * Defaults to the first user in the database if no email is provided.
 */
import 'dotenv/config'
import { Pool } from 'pg'

const pool = new Pool({ connectionString: process.env.DATABASE_URL })

function daysAgo(n: number): string {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toISOString().split('T')[0]
}

async function seed(targetEmail?: string) {
  const userResult = await pool.query<{ id: string; email: string }>(
    targetEmail
      ? 'SELECT id, email FROM users WHERE email = $1 AND deleted_at IS NULL'
      : 'SELECT id, email FROM users WHERE deleted_at IS NULL ORDER BY created_at LIMIT 1',
    targetEmail ? [targetEmail] : [],
  )

  if (userResult.rowCount === 0) {
    throw new Error(targetEmail ? `User ${targetEmail} not found` : 'No users in the database')
  }

  const user = userResult.rows[0]
  console.log(`Seeding transactions for: ${user.email} (${user.id})`)

  const catResult = await pool.query<{ id: string; name: string; type: string }>(
    'SELECT id, name, type FROM categories WHERE user_id = $1 AND deleted_at IS NULL',
    [user.id],
  )

  const cats: Record<string, string> = {}
  for (const row of catResult.rows) {
    cats[row.name] = row.id
  }

  const transactions: Array<{
    categoryName: string
    type: 'income' | 'expense'
    amountPence: number
    description: string
    daysAgo: number
    notes?: string
  }> = [
    // Income
    { categoryName: 'Salary', type: 'income', amountPence: 350000, description: 'Monthly salary — March', daysAgo: 17, notes: 'Net pay after tax' },
    { categoryName: 'Freelance', type: 'income', amountPence: 75000, description: 'Website redesign project', daysAgo: 12 },
    { categoryName: 'Investment', type: 'income', amountPence: 18500, description: 'Dividend payment — ISA', daysAgo: 8 },
    { categoryName: 'Freelance', type: 'income', amountPence: 32000, description: 'Consulting session x4', daysAgo: 3 },

    // Housing
    { categoryName: 'Housing', type: 'expense', amountPence: 120000, description: 'Rent — March', daysAgo: 16 },
    { categoryName: 'Utilities', type: 'expense', amountPence: 8750, description: 'Electricity bill', daysAgo: 14 },
    { categoryName: 'Utilities', type: 'expense', amountPence: 4200, description: 'Broadband & phone', daysAgo: 14 },
    { categoryName: 'Utilities', type: 'expense', amountPence: 3100, description: 'Gas bill', daysAgo: 10 },

    // Food & Drink
    { categoryName: 'Food & Drink', type: 'expense', amountPence: 6840, description: 'Weekly grocery shop', daysAgo: 15 },
    { categoryName: 'Food & Drink', type: 'expense', amountPence: 2450, description: 'Lunch with colleagues', daysAgo: 13 },
    { categoryName: 'Food & Drink', type: 'expense', amountPence: 7200, description: 'Weekly grocery shop', daysAgo: 8 },
    { categoryName: 'Food & Drink', type: 'expense', amountPence: 1890, description: 'Coffee & bakery', daysAgo: 6 },
    { categoryName: 'Food & Drink', type: 'expense', amountPence: 4300, description: 'Dinner out', daysAgo: 4 },
    { categoryName: 'Food & Drink', type: 'expense', amountPence: 6950, description: 'Weekly grocery shop', daysAgo: 1 },

    // Transport
    { categoryName: 'Transport', type: 'expense', amountPence: 19800, description: 'Monthly travel card', daysAgo: 17 },
    { categoryName: 'Transport', type: 'expense', amountPence: 4500, description: 'Fuel', daysAgo: 9 },
    { categoryName: 'Transport', type: 'expense', amountPence: 1200, description: 'Taxi — late night', daysAgo: 5 },

    // Entertainment
    { categoryName: 'Entertainment', type: 'expense', amountPence: 1499, description: 'Netflix subscription', daysAgo: 15 },
    { categoryName: 'Entertainment', type: 'expense', amountPence: 1099, description: 'Spotify subscription', daysAgo: 15 },
    { categoryName: 'Entertainment', type: 'expense', amountPence: 3200, description: 'Cinema tickets x2', daysAgo: 11 },
    { categoryName: 'Entertainment', type: 'expense', amountPence: 8500, description: 'Concert tickets', daysAgo: 7 },

    // Shopping
    { categoryName: 'Shopping', type: 'expense', amountPence: 15999, description: 'Trainers', daysAgo: 13 },
    { categoryName: 'Shopping', type: 'expense', amountPence: 4250, description: 'Books & stationery', daysAgo: 9 },
    { categoryName: 'Shopping', type: 'expense', amountPence: 6799, description: 'Clothing — sale', daysAgo: 2 },

    // Healthcare
    { categoryName: 'Healthcare', type: 'expense', amountPence: 2500, description: 'GP prescription', daysAgo: 10 },
    { categoryName: 'Healthcare', type: 'expense', amountPence: 7500, description: 'Dentist check-up', daysAgo: 5 },
  ]

  let inserted = 0
  for (const t of transactions) {
    const categoryId = cats[t.categoryName]
    if (!categoryId) {
      console.warn(`  SKIP — category not found: ${t.categoryName}`)
      continue
    }

    await pool.query(
      `INSERT INTO transactions
         (user_id, category_id, type, amount_pence, currency, description, notes, transaction_date)
       VALUES ($1, $2, $3, $4, 'GBP', $5, $6, $7)`,
      [user.id, categoryId, t.type, t.amountPence, t.description, t.notes ?? null, daysAgo(t.daysAgo)],
    )
    console.log(`  + ${t.type.padEnd(7)} £${(t.amountPence / 100).toFixed(2).padStart(8)}  ${t.description}`)
    inserted++
  }

  console.log(`\nDone — ${inserted} transactions inserted.`)
}

const targetEmail = process.argv[2]
seed(targetEmail)
  .then(() => pool.end())
  .catch((err) => {
    console.error('Seed failed:', err.message)
    pool.end()
    process.exit(1)
  })
