import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, Pencil, Trash2, X, Tag, AlertCircle, Lock } from 'lucide-react'
import { useCategories } from '@/hooks/useCategories'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { EmptyState } from '@/components/ui/EmptyState'
import type { Category, CreateCategoryPayload, TransactionType } from '@/types/category.types'

// ─── Modal ────────────────────────────────────────────────────────────────────

const fieldCls =
  'w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-800 placeholder-slate-400 transition-all focus:border-indigo-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20'

interface CategoryModalProps {
  category?: Category
  onClose: () => void
  onSave: (data: CreateCategoryPayload) => Promise<void>
}

function CategoryModal({ category, onClose, onSave }: CategoryModalProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<{ name: string; type: TransactionType; colour: string; icon: string }>({
    defaultValues: {
      name: category?.name ?? '',
      type: category?.type ?? 'expense',
      colour: category?.colour ?? '#6366F1',
      icon: category?.icon ?? 'tag',
    },
  })

  const colour = watch('colour')

  async function onSubmit(values: { name: string; type: TransactionType; colour: string; icon: string }) {
    await onSave(values)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center animate-fade-in">
      <div className="w-full max-w-md animate-scale-in">
        <div className="overflow-hidden rounded-2xl bg-white shadow-card-hover">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-800">
              {category ? 'Edit Category' : 'New Category'}
            </h2>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-6">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Name</label>
              <input
                type="text"
                placeholder="e.g. Groceries"
                {...register('name', { required: 'Name is required', maxLength: 100 })}
                className={fieldCls}
              />
              {errors.name && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
                  <AlertCircle className="h-3 w-3" /> {errors.name.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Type</label>
              <select
                {...register('type', { required: true })}
                disabled={!!category}
                className={`${fieldCls} disabled:cursor-not-allowed disabled:opacity-60`}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Colour</label>
                <div className="flex items-center gap-2.5">
                  <label className="relative cursor-pointer">
                    <div
                      className="h-10 w-10 shrink-0 rounded-xl border-2 border-white shadow-card"
                      style={{ backgroundColor: colour }}
                    />
                    <input
                      type="color"
                      {...register('colour')}
                      className="sr-only"
                    />
                  </label>
                  <input
                    type="text"
                    {...register('colour', {
                      required: true,
                      pattern: { value: /^#[0-9A-Fa-f]{6}$/, message: 'Valid hex required' },
                    })}
                    className={fieldCls}
                  />
                </div>
                {errors.colour && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
                    <AlertCircle className="h-3 w-3" /> {errors.colour.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Icon name</label>
                <input
                  type="text"
                  placeholder="e.g. tag"
                  {...register('icon', { required: 'Icon is required' })}
                  className={fieldCls}
                />
                {errors.icon && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
                    <AlertCircle className="h-3 w-3" /> {errors.icon.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl px-4 py-2.5 text-sm font-medium text-slate-500 hover:bg-slate-100 transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 active:scale-95 disabled:opacity-50 transition-all duration-150"
              >
                {isSubmitting ? 'Saving…' : 'Save category'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

// ─── Category list section ────────────────────────────────────────────────────

interface CategoryListProps {
  label: string
  accent: string
  categories: Category[]
  onEdit: (c: Category) => void
  onDelete: (id: string) => void
}

function CategorySection({ label, accent, categories, onEdit, onDelete }: CategoryListProps) {
  return (
    <div>
      <div className={`mb-4 inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold ${accent}`}>
        {label}
      </div>
      {categories.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-200 p-6 text-center text-sm text-slate-400">
          No {label.toLowerCase()} categories yet.
        </div>
      ) : (
        <div className="space-y-2">
          {categories.map((c, i) => (
            <div
              key={c.id}
              className="group flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/60 px-4 py-3 transition-all hover:bg-white hover:shadow-card animate-slide-up"
              style={{ animationDelay: `${i * 40}ms` }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl"
                  style={{ backgroundColor: `${c.colour}20` }}
                >
                  <div className="h-3 w-3 rounded-full" style={{ backgroundColor: c.colour }} />
                </div>
                <div>
                  <p className="text-sm font-medium text-slate-800">{c.name}</p>
                  <p className="text-xs text-slate-400">{c.icon}</p>
                </div>
                {c.isSystem && (
                  <div className="flex items-center gap-1 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-400">
                    <Lock className="h-2.5 w-2.5" />
                    System
                  </div>
                )}
              </div>
              {!c.isSystem && (
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onEdit(c)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </button>
                  <button
                    onClick={() => onDelete(c.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function CategoriesPage() {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | undefined>()
  const { categories, isLoading, error, create, update, remove } = useCategories()

  const incomeCategories = categories.filter((c) => c.type === 'income')
  const expenseCategories = categories.filter((c) => c.type === 'expense')

  function openCreate() {
    setEditingCategory(undefined)
    setModalOpen(true)
  }

  function openEdit(c: Category) {
    setEditingCategory(c)
    setModalOpen(true)
  }

  async function handleSave(data: CreateCategoryPayload) {
    if (editingCategory) {
      await update(editingCategory.id, data)
    } else {
      await create(data)
    }
  }

  async function handleDelete(id: string) {
    if (window.confirm('Delete this category?')) {
      await remove(id)
    }
  }

  if (isLoading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error} />

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Categories</h1>
          <p className="mt-0.5 text-sm text-slate-400">Organise your transactions</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 active:scale-95 transition-all duration-150 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={Tag}
          title="No categories yet"
          description="Create a category to start organising your transactions."
          action={{ label: 'Add Category', onClick: openCreate }}
        />
      ) : (
        <Card className="animate-slide-up">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
            <CategorySection
              label="Income"
              accent="bg-emerald-50 text-emerald-700"
              categories={incomeCategories}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
            <CategorySection
              label="Expenses"
              accent="bg-red-50 text-red-600"
              categories={expenseCategories}
              onEdit={openEdit}
              onDelete={handleDelete}
            />
          </div>
        </Card>
      )}

      {modalOpen && (
        <CategoryModal
          category={editingCategory}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
