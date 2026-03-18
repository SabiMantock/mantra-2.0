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

export interface CreateCategoryPayload {
  name: string
  type: TransactionType
  colour?: string
  icon?: string
}

export type UpdateCategoryPayload = Partial<CreateCategoryPayload>
