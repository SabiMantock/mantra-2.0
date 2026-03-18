import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Plus, ArrowLeftRight, Pencil, Trash2, X, Search, AlertCircle } from 'lucide-react'
import { useTransactions } from '@/hooks/useTransactions'
import { useCategories } from '@/hooks/useCategories'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { EmptyState } from '@/components/ui/EmptyState'
import { TransactionTypeBadge } from '@/components/ui/Badge'
import { formatPence, poundsToPence, penceToPounds } from '@/utils/currency'
import { formatDate, today } from '@/utils/dates'
import type { Transaction, TransactionFilters, CreateTransactionPayload } from '@/types/transaction.types'
import type { TransactionType } from '@/types/category.types'

// ─── Shared form styles ───────────────────────────────────────────────────────

const fieldCls =
  'w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 transition-all focus:border-indigo-500 focus:bg-white dark:focus:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20'

// ─── Modal ────────────────────────────────────────────────────────────────────

interface TransactionModalProps {
  transaction?: Transaction
  onClose: () => void
  onSave: (data: CreateTransactionPayload) => Promise<void>
  categories: ReturnType<typeof useCategories>['categories']
}

function TransactionModal({ transaction, onClose, onSave, categories }: TransactionModalProps) {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<{
    description: string
    amount: string
    type: TransactionType
    categoryId: string
    transactionDate: string
    notes: string
  }>({
    defaultValues: {
      description: transaction?.description ?? '',
      amount: transaction ? penceToPounds(transaction.amountPence) : '',
      type: transaction?.type ?? 'expense',
      categoryId: transaction?.categoryId ?? '',
      transactionDate: transaction?.transactionDate ?? today(),
      notes: transaction?.notes ?? '',
    },
  })

  const selectedType = watch('type')
  const filteredCategories = categories.filter((c) => c.type === selectedType)

  async function onSubmit(values: {
    description: string
    amount: string
    type: TransactionType
    categoryId: string
    transactionDate: string
    notes: string
  }) {
    await onSave({
      description: values.description,
      amountPence: poundsToPence(values.amount),
      type: values.type,
      categoryId: values.categoryId,
      transactionDate: values.transactionDate,
      notes: values.notes || undefined,
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center animate-fade-in">
      <div className="w-full max-w-lg animate-scale-in">
        <div className="overflow-hidden rounded-2xl bg-white dark:bg-slate-800 shadow-card-hover">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 px-6 py-4">
            <h2 className="text-base font-semibold text-slate-800">
              {transaction ? 'Edit Transaction' : 'New Transaction'}
            </h2>
            <button
              onClick={onClose}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-all"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 p-6">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Description</label>
              <input
                type="text"
                placeholder="e.g. Monthly groceries"
                {...register('description', { required: 'Description is required' })}
                className={fieldCls}
              />
              {errors.description && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
                  <AlertCircle className="h-3 w-3" /> {errors.description.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Amount (£)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  placeholder="0.00"
                  {...register('amount', {
                    required: 'Amount is required',
                    min: { value: 0.01, message: 'Must be greater than 0' },
                  })}
                  className={fieldCls}
                />
                {errors.amount && (
                  <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
                    <AlertCircle className="h-3 w-3" /> {errors.amount.message}
                  </p>
                )}
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-medium text-slate-700">Type</label>
                <select {...register('type', { required: true })} className={fieldCls}>
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Category</label>
              <select
                {...register('categoryId', { required: 'Category is required' })}
                className={fieldCls}
              >
                <option value="">Select a category</option>
                {filteredCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.categoryId && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
                  <AlertCircle className="h-3 w-3" /> {errors.categoryId.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">Date</label>
              <input
                type="date"
                {...register('transactionDate', { required: 'Date is required' })}
                className={fieldCls}
              />
              {errors.transactionDate && (
                <p className="mt-1.5 flex items-center gap-1 text-xs text-red-500">
                  <AlertCircle className="h-3 w-3" /> {errors.transactionDate.message}
                </p>
              )}
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-slate-700">
                Notes <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <textarea
                {...register('notes')}
                rows={2}
                placeholder="Any additional notes…"
                className={fieldCls}
              />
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
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                    Saving…
                  </span>
                ) : (
                  'Save transaction'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function TransactionsPage() {
  const [filters, setFilters] = useState<TransactionFilters>({ page: 1, limit: 20 })
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | undefined>()

  const { transactions, total, page, limit, isLoading, error, create, update, remove } =
    useTransactions(filters)
  const { categories } = useCategories()

  const totalPages = Math.ceil(total / limit)

  function openCreate() {
    setEditingTransaction(undefined)
    setModalOpen(true)
  }

  function openEdit(t: Transaction) {
    setEditingTransaction(t)
    setModalOpen(true)
  }

  async function handleSave(data: CreateTransactionPayload) {
    if (editingTransaction) {
      await update(editingTransaction.id, data)
    } else {
      await create(data)
    }
  }

  async function handleDelete(id: string) {
    if (window.confirm('Delete this transaction?')) {
      await remove(id)
    }
  }

  const filterInputCls =
    'rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm text-slate-700 shadow-card focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all'

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Transactions</h1>
          <p className="mt-0.5 text-sm text-slate-400">Manage your income and expenses</p>
        </div>
        <button
          onClick={openCreate}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 active:scale-95 transition-all duration-150 shadow-sm"
        >
          <Plus className="h-4 w-4" />
          Add Transaction
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search transactions…"
            value={filters.search ?? ''}
            onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value || undefined, page: 1 }))}
            className={`${filterInputCls} pl-9`}
          />
        </div>
        <select
          value={filters.type ?? ''}
          onChange={(e) =>
            setFilters((f) => ({
              ...f,
              type: (e.target.value as TransactionType) || undefined,
              page: 1,
            }))
          }
          className={filterInputCls}
        >
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
        <input
          type="date"
          value={filters.from ?? ''}
          onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value || undefined, page: 1 }))}
          className={filterInputCls}
        />
        <span className="text-slate-300 text-sm">—</span>
        <input
          type="date"
          value={filters.to ?? ''}
          onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value || undefined, page: 1 }))}
          className={filterInputCls}
        />
      </div>

      {/* Table / States */}
      {isLoading ? (
        <LoadingSpinner />
      ) : error ? (
        <ErrorMessage message={error} />
      ) : transactions.length === 0 ? (
        <EmptyState
          icon={ArrowLeftRight}
          title="No transactions found"
          description="Add your first transaction or adjust your filters."
          action={{ label: 'Add Transaction', onClick: openCreate }}
        />
      ) : (
        <Card className="!p-0 overflow-hidden animate-slide-up">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/50">
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Date
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Description
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Category
                </th>
                <th className="px-6 py-3.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Type
                </th>
                <th className="px-6 py-3.5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Amount
                </th>
                <th className="px-6 py-3.5" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {transactions.map((t, i) => (
                <tr
                  key={t.id}
                  className="group animate-fade-in transition-colors hover:bg-slate-50/80"
                  style={{ animationDelay: `${i * 30}ms` }}
                >
                  <td className="px-6 py-4 text-sm text-slate-400 whitespace-nowrap">
                    {formatDate(t.transactionDate)}
                  </td>
                  <td className="px-6 py-4 text-sm font-medium text-slate-800">{t.description}</td>
                  <td className="px-6 py-4 text-sm">
                    {t.category && (
                      <div className="flex items-center gap-2">
                        <div
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: t.category.colour }}
                        />
                        <span className="text-slate-500">{t.category.name}</span>
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <TransactionTypeBadge type={t.type} />
                  </td>
                  <td className="px-6 py-4 text-right text-sm font-semibold whitespace-nowrap">
                    <span className={t.type === 'income' ? 'text-emerald-600' : 'text-red-500'}>
                      {t.type === 'expense' ? '−' : '+'}
                      {formatPence(t.amountPence)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        onClick={() => openEdit(t)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 transition-all"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-500 transition-all"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/30 px-6 py-4">
              <p className="text-sm text-slate-400">
                Showing {(page - 1) * limit + 1}–{Math.min(page * limit, total)} of {total}
              </p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) - 1 }))}
                  disabled={page === 1}
                  className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-white hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Previous
                </button>
                <span className="min-w-[4rem] text-center text-sm text-slate-400">
                  {page} / {totalPages}
                </span>
                <button
                  onClick={() => setFilters((f) => ({ ...f, page: (f.page ?? 1) + 1 }))}
                  disabled={page === totalPages}
                  className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-sm font-medium text-slate-600 hover:bg-white hover:border-slate-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </Card>
      )}

      {modalOpen && (
        <TransactionModal
          transaction={editingTransaction}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
          categories={categories}
        />
      )}
    </div>
  )
}
