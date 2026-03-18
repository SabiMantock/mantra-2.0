/**
 * Formats an integer amount in pence to a display string.
 * e.g. 125000 → "£1,250.00"
 */
export function formatPence(pence: number, currency = 'GBP'): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(pence / 100)
}

/**
 * Converts a decimal pounds string from a form input to integer pence.
 * e.g. "12.50" → 1250
 */
export function poundsToPence(pounds: string): number {
  return Math.round(parseFloat(pounds) * 100)
}

/**
 * Converts integer pence to a decimal string for form inputs.
 * e.g. 1250 → "12.50"
 */
export function penceToPounds(pence: number): string {
  return (pence / 100).toFixed(2)
}
