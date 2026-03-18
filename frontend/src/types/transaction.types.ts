import type { Category, TransactionType } from './category.types'

export interface Transaction {
  id: string
  userId: string
  categoryId: string
  category?: Category
  type: TransactionType
  amountPence: number
  currency: string
  description: string
  notes?: string
  transactionDate: string
  createdAt: string
  updatedAt: string
}

export interface CreateTransactionPayload {
  categoryId: string
  type: TransactionType
  amountPence: number
  currency?: string
  description: string
  notes?: string
  transactionDate: string
}

export type UpdateTransactionPayload = Partial<CreateTransactionPayload>

export interface TransactionFilters {
  page?: number
  limit?: number
  type?: TransactionType
  categoryId?: string
  from?: string
  to?: string
  search?: string
}

export interface TransactionListResponse {
  transactions: Transaction[]
  total: number
  page: number
  limit: number
}
