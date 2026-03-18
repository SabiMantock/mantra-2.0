import { z } from 'zod'

export const createCategorySchema = z.object({
  name: z.string().min(1).max(100),
  type: z.enum(['income', 'expense']),
  colour: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .default('#6366F1'),
  icon: z.string().min(1).max(50).default('tag'),
})

export const updateCategorySchema = createCategorySchema.partial()

export type CreateCategoryBody = z.infer<typeof createCategorySchema>
export type UpdateCategoryBody = z.infer<typeof updateCategorySchema>
