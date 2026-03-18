import api from './api'
import type {
  Transaction,
  CreateTransactionPayload,
  UpdateTransactionPayload,
  TransactionFilters,
  TransactionListResponse,
} from '@/types/transaction.types'
import type { ApiSuccessResponse } from '@/types/api.types'

export async function getTransactions(filters?: TransactionFilters): Promise<TransactionListResponse> {
  const { data } = await api.get<ApiSuccessResponse<TransactionListResponse>>('/transactions', {
    params: filters,
  })
  return data.data
}

export async function getTransaction(id: string): Promise<Transaction> {
  const { data } = await api.get<ApiSuccessResponse<Transaction>>(`/transactions/${id}`)
  return data.data
}

export async function createTransaction(payload: CreateTransactionPayload): Promise<Transaction> {
  const { data } = await api.post<ApiSuccessResponse<Transaction>>('/transactions', payload)
  return data.data
}

export async function updateTransaction(
  id: string,
  payload: UpdateTransactionPayload,
): Promise<Transaction> {
  const { data } = await api.put<ApiSuccessResponse<Transaction>>(`/transactions/${id}`, payload)
  return data.data
}

export async function deleteTransaction(id: string): Promise<void> {
  await api.delete(`/transactions/${id}`)
}
