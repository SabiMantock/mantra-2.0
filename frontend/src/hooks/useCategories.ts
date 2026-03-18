import { useState, useEffect } from 'react'
import type { Category, CreateCategoryPayload, UpdateCategoryPayload } from '@/types/category.types'
import * as categoriesService from '@/services/categories.service'

export function useCategories() {
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  async function load() {
    setIsLoading(true)
    setError(null)
    try {
      const data = await categoriesService.getCategories()
      setCategories(data)
    } catch {
      setError('Failed to load categories')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function create(payload: CreateCategoryPayload): Promise<Category> {
    const created = await categoriesService.createCategory(payload)
    setCategories((prev) => [...prev, created])
    return created
  }

  async function update(id: string, payload: UpdateCategoryPayload): Promise<Category> {
    const updated = await categoriesService.updateCategory(id, payload)
    setCategories((prev) => prev.map((c) => (c.id === id ? updated : c)))
    return updated
  }

  async function remove(id: string): Promise<void> {
    await categoriesService.deleteCategory(id)
    setCategories((prev) => prev.filter((c) => c.id !== id))
  }

  return { categories, isLoading, error, create, update, remove, refetch: load }
}
