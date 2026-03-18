import api from './api'
import type { Category, CreateCategoryPayload, UpdateCategoryPayload } from '@/types/category.types'
import type { ApiSuccessResponse } from '@/types/api.types'

export async function getCategories(): Promise<Category[]> {
  const { data } = await api.get<ApiSuccessResponse<Category[]>>('/categories')
  return data.data
}

export async function createCategory(payload: CreateCategoryPayload): Promise<Category> {
  const { data } = await api.post<ApiSuccessResponse<Category>>('/categories', payload)
  return data.data
}

export async function updateCategory(id: string, payload: UpdateCategoryPayload): Promise<Category> {
  const { data } = await api.put<ApiSuccessResponse<Category>>(`/categories/${id}`, payload)
  return data.data
}

export async function deleteCategory(id: string): Promise<void> {
  await api.delete(`/categories/${id}`)
}
