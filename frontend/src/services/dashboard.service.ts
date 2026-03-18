import api from './api'
import type { DashboardSummary, SpendingByCategory } from '@/types/dashboard.types'
import type { ApiSuccessResponse } from '@/types/api.types'

export async function getDashboardSummary(from: string, to: string): Promise<DashboardSummary> {
  const { data } = await api.get<ApiSuccessResponse<DashboardSummary>>('/dashboard/summary', {
    params: { from, to },
  })
  return data.data
}

export async function getSpendingByCategory(
  from: string,
  to: string,
): Promise<SpendingByCategory[]> {
  const { data } = await api.get<ApiSuccessResponse<SpendingByCategory[]>>(
    '/dashboard/spending-by-category',
    { params: { from, to } },
  )
  return data.data
}
