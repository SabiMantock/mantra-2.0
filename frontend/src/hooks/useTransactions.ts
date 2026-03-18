import { useState, useEffect, useCallback } from 'react'
import type {
  Transaction,
  TransactionFilters,
  TransactionListResponse,
  CreateTransactionPayload,
  UpdateTransactionPayload,
} from '@/types/transaction.types'
import * as transactionsService from '@/services/transactions.service'

const EMPTY_LIST: TransactionListResponse = { transactions: [], total: 0, page: 1, limit: 20 }

export function useTransactions(filters?: TransactionFilters) {
  const [data, setData] = useState<TransactionListResponse>(EMPTY_LIST)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Stable serialised key for filters so useCallback doesn't change on every render
  const filtersKey = JSON.stringify(filters)

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(null)
    try {
      const result = await transactionsService.getTransactions(filters)
      setData(result)
    } catch {
      setError('Failed to load transactions')
    } finally {
      setIsLoading(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filtersKey])

  useEffect(() => {
    load()
  }, [load])

  async function create(payload: CreateTransactionPayload): Promise<Transaction> {
    const created = await transactionsService.createTransaction(payload)
    await load()
    return created
  }

  async function update(id: string, payload: UpdateTransactionPayload): Promise<Transaction> {
    const updated = await transactionsService.updateTransaction(id, payload)
    await load()
    return updated
  }

  async function remove(id: string): Promise<void> {
    await transactionsService.deleteTransaction(id)
    await load()
  }

  return { ...data, isLoading, error, create, update, remove, refetch: load }
}
