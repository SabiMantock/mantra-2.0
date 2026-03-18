import type { Category } from './category.types'

export interface Transaction {
  id: string
  userId: string
  categoryId: string
  category?: Category
  type: 'income' | 'expense'
  amountPence: number
  currency: string
  description: string
  notes?: string
  transactionDate: string
  createdAt: string
  updatedAt: string
}
