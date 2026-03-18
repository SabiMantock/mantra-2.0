export interface DashboardSummary {
  totalIncomePence: number
  totalExpensesPence: number
  netPence: number
  transactionCount: number
}

export interface SpendingByCategory {
  categoryId: string
  categoryName: string
  colour: string
  totalPence: number
  percentageOfTotal: number
}
