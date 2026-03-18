import { clsx } from 'clsx'
import type { TransactionType } from '@/types/category.types'

interface TransactionTypeBadgeProps {
  type: TransactionType
}

export function TransactionTypeBadge({ type }: TransactionTypeBadgeProps) {
  return (
    <span
      className={clsx(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium',
        type === 'income'
          ? 'bg-emerald-50 text-emerald-700'
          : 'bg-red-50 text-red-600',
      )}
    >
      {type === 'income' ? 'Income' : 'Expense'}
    </span>
  )
}
