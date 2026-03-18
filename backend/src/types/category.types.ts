export type TransactionType = 'income' | 'expense'

export interface Category {
  id: string
  userId: string
  name: string
  type: TransactionType
  colour: string
  icon: string
  isSystem: boolean
  createdAt: string
  updatedAt: string
}
