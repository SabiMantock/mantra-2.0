/**
 * Returns the first day of the current month as YYYY-MM-DD.
 */
export function currentMonthStart(): string {
  const now = new Date()
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-01`
}

/**
 * Returns today's date as YYYY-MM-DD.
 */
export function today(): string {
  return new Date().toISOString().split('T')[0]
}

/**
 * Formats a YYYY-MM-DD date string to a readable display format.
 * e.g. "2024-03-15" → "15 Mar 2024"
 */
export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}
