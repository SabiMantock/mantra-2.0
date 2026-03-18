import { useState, useEffect } from 'react'
import type { DashboardSummary, SpendingByCategory } from '@/types/dashboard.types'
import { getDashboardSummary, getSpendingByCategory } from '@/services/dashboard.service'
import { currentMonthStart, today } from '@/utils/dates'

interface UseDashboardOptions {
  from?: string
  to?: string
}

export function useDashboard({ from = currentMonthStart(), to = today() }: UseDashboardOptions = {}) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null)
  const [spending, setSpending] = useState<SpendingByCategory[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setIsLoading(true)
    setError(null)
    Promise.all([getDashboardSummary(from, to), getSpendingByCategory(from, to)])
      .then(([s, sp]) => {
        setSummary(s)
        setSpending(sp)
      })
      .catch(() => setError('Failed to load dashboard data'))
      .finally(() => setIsLoading(false))
  }, [from, to])

  return { summary, spending, isLoading, error }
}
