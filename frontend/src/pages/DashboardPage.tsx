import { useState } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  type PieLabelRenderProps,
} from 'recharts'
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ArrowLeftRight,
  BarChart3,
  CalendarDays,
} from 'lucide-react'
import { useDashboard } from '@/hooks/useDashboard'
import { useTransactions } from '@/hooks/useTransactions'
import { useTheme } from '@/context/ThemeContext'
import type { SpendingByCategory } from '@/types/dashboard.types'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'
import { ErrorMessage } from '@/components/ui/ErrorMessage'
import { EmptyState } from '@/components/ui/EmptyState'
import { TransactionTypeBadge } from '@/components/ui/Badge'
import { formatPence } from '@/utils/currency'
import { currentMonthStart, today, formatDate } from '@/utils/dates'

// ─── Stat card ───────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string
  amount: number
  icon: React.ElementType
  variant: 'income' | 'expense' | 'neutral' | 'balance'
}

function StatCard({ label, amount, icon: Icon, variant }: StatCardProps) {
  const isNegative = variant === 'balance' && amount < 0

  const colorMap = {
    income: {
      bg: 'bg-emerald-50 dark:bg-emerald-950/40',
      icon: 'text-emerald-600 dark:text-emerald-400',
      value: 'text-emerald-600 dark:text-emerald-400',
    },
    expense: {
      bg: 'bg-red-50 dark:bg-red-950/40',
      icon: 'text-red-500 dark:text-red-400',
      value: 'text-red-500 dark:text-red-400',
    },
    neutral: {
      bg: 'bg-slate-100 dark:bg-slate-700',
      icon: 'text-slate-500 dark:text-slate-400',
      value: 'text-slate-800 dark:text-slate-100',
    },
    balance: {
      bg: isNegative ? 'bg-red-50 dark:bg-red-950/40' : 'bg-indigo-50 dark:bg-indigo-950/40',
      icon: isNegative ? 'text-red-500 dark:text-red-400' : 'text-indigo-600 dark:text-indigo-400',
      value: isNegative ? 'text-red-500 dark:text-red-400' : 'text-indigo-600 dark:text-indigo-400',
    },
  }

  const colors = colorMap[variant]

  return (
    <div className="animate-slide-up bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
          <p className={`mt-2 text-2xl font-bold leading-none ${colors.value}`}>
            {formatPence(amount)}
          </p>
        </div>
        <div className={`rounded-xl p-2.5 ${colors.bg}`}>
          <Icon className={`h-5 w-5 ${colors.icon}`} />
        </div>
      </div>
    </div>
  )
}

// ─── Custom donut label ───────────────────────────────────────────────────────

function renderDonutLabel({ payload }: PieLabelRenderProps) {
  const pct = (payload as SpendingByCategory | undefined)?.percentageOfTotal
  if (!pct || pct < 5) return null
  return `${pct.toFixed(0)}%`
}

// ─── Date range filter ────────────────────────────────────────────────────────

interface DateFilterProps {
  from: string
  to: string
  onChange: (from: string, to: string) => void
}

function DateFilter({ from, to, onChange }: DateFilterProps) {
  const cls =
    'rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 shadow-card focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all'

  return (
    <div className="flex items-center gap-2 text-sm">
      <CalendarDays className="h-4 w-4 text-slate-400" />
      <input type="date" value={from} onChange={(e) => onChange(e.target.value, to)} className={cls} />
      <span className="text-slate-300 dark:text-slate-600">—</span>
      <input type="date" value={to} onChange={(e) => onChange(from, e.target.value)} className={cls} />
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export function DashboardPage() {
  const [from, setFrom] = useState(currentMonthStart())
  const [to, setTo] = useState(today())
  const { summary, spending, isLoading, error } = useDashboard({ from, to })
  const { transactions } = useTransactions({ limit: 6 })
  const { theme } = useTheme()

  const isDark = theme === 'dark'

  // Recharts theme-aware styles
  const tooltipStyle = {
    borderRadius: '12px',
    border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
    backgroundColor: isDark ? '#1e293b' : '#ffffff',
    color: isDark ? '#f1f5f9' : '#1e293b',
    fontSize: '12px',
    boxShadow: '0 8px 24px rgba(0,0,0,0.12)',
  }
  const gridColor = isDark ? '#1e293b' : '#f1f5f9'
  const tickColor = isDark ? '#64748b' : '#94a3b8'

  if (isLoading) return <LoadingSpinner />
  if (error) return <ErrorMessage message={error} />

  const hasData = summary !== null && summary.transactionCount > 0
  const spendingData = spending.filter((s) => s.totalPence > 0)
  const barData = spendingData.slice(0, 6).map((s) => ({
    name: s.categoryName.length > 10 ? s.categoryName.slice(0, 10) + '…' : s.categoryName,
    amount: s.totalPence / 100,
    fill: s.colour,
  }))

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-slate-400">Your financial overview for this period</p>
        <DateFilter from={from} to={to} onChange={(f, t) => { setFrom(f); setTo(t) }} />
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4 stagger-children">
        <StatCard label="Total Income" amount={summary?.totalIncomePence ?? 0} icon={TrendingUp} variant="income" />
        <StatCard label="Total Expenses" amount={summary?.totalExpensesPence ?? 0} icon={TrendingDown} variant="expense" />
        <StatCard label="Net Balance" amount={summary?.netPence ?? 0} icon={Wallet} variant="balance" />
        <div className="animate-slide-up bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-card-hover">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">Transactions</p>
              <p className="mt-2 text-2xl font-bold leading-none text-slate-800 dark:text-slate-100">
                {summary?.transactionCount ?? 0}
              </p>
            </div>
            <div className="rounded-xl bg-violet-50 dark:bg-violet-950/40 p-2.5">
              <ArrowLeftRight className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            </div>
          </div>
        </div>
      </div>

      {!hasData ? (
        <EmptyState
          icon={BarChart3}
          title="No transactions yet"
          description="Add your first transaction to start seeing insights here."
        />
      ) : (
        <>
          {/* Charts row */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
            {/* Bar chart */}
            <Card className="lg:col-span-3 animate-slide-up animation-delay-200">
              <div className="mb-5">
                <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">Spending by Category</h2>
                <p className="mt-0.5 text-xs text-slate-400">Top categories this period</p>
              </div>
              {barData.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-400">No expenses in this period</p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <BarChart data={barData} barSize={32} barGap={4}>
                    <defs>
                      {barData.map((entry, i) => (
                        <linearGradient key={i} id={`bar-grad-${i}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor={entry.fill} stopOpacity={1} />
                          <stop offset="100%" stopColor={entry.fill} stopOpacity={0.6} />
                        </linearGradient>
                      ))}
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                    <XAxis dataKey="name" tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fill: tickColor, fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={(v: number) => `£${v}`} />
                    <Tooltip
                      cursor={{ fill: isDark ? '#ffffff08' : '#f8fafc', radius: 8 }}
                      formatter={(value: number) => [`£${value.toFixed(2)}`, 'Amount']}
                      contentStyle={tooltipStyle}
                    />
                    <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
                      {barData.map((entry, i) => (
                        <Cell key={i} fill={`url(#bar-grad-${i})`} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card>

            {/* Donut chart */}
            <Card className="lg:col-span-2 animate-slide-up animation-delay-300">
              <div className="mb-4">
                <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">Expense Split</h2>
                <p className="mt-0.5 text-xs text-slate-400">Share by category</p>
              </div>
              {spendingData.length === 0 ? (
                <p className="py-12 text-center text-sm text-slate-400">No expenses in this period</p>
              ) : (
                <>
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <defs>
                        {spendingData.map((entry, i) => (
                          <filter key={i} id={`pie-shadow-${i}`}>
                            <feDropShadow dx="0" dy="2" stdDeviation="3" floodColor={entry.colour} floodOpacity="0.3" />
                          </filter>
                        ))}
                      </defs>
                      <Pie
                        data={spendingData}
                        dataKey="totalPence"
                        nameKey="categoryName"
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={82}
                        paddingAngle={4}
                        label={renderDonutLabel}
                        labelLine={false}
                        strokeWidth={0}
                      >
                        {spendingData.map((entry) => (
                          <Cell key={entry.categoryId} fill={entry.colour} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value) => typeof value === 'number' ? formatPence(value) : String(value)}
                        contentStyle={tooltipStyle}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="mt-3 space-y-2.5">
                    {spendingData.slice(0, 5).map((entry) => (
                      <div key={entry.categoryId} className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: entry.colour }} />
                          <span className="text-xs text-slate-500 dark:text-slate-400">{entry.categoryName}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="h-1 w-16 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-700">
                            <div className="h-full rounded-full" style={{ width: `${entry.percentageOfTotal}%`, backgroundColor: entry.colour }} />
                          </div>
                          <span className="w-8 text-right text-xs font-medium text-slate-700 dark:text-slate-300">
                            {entry.percentageOfTotal.toFixed(0)}%
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </Card>
          </div>

          {/* Recent transactions */}
          <Card className="animate-slide-up animation-delay-400 !p-0 overflow-hidden">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-700 px-6 py-4">
              <h2 className="text-base font-semibold text-slate-800 dark:text-slate-100">Recent Transactions</h2>
              <a href="/transactions" className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 transition-colors">
                View all →
              </a>
            </div>
            {transactions.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-400">No transactions yet</p>
            ) : (
              <div className="divide-y divide-slate-50 dark:divide-slate-700/50">
                {transactions.map((t, i) => (
                  <div
                    key={t.id}
                    className="flex items-center gap-4 px-6 py-3.5 transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/40 animate-slide-up"
                    style={{ animationDelay: `${500 + i * 50}ms` }}
                  >
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                      style={{ backgroundColor: `${t.category?.colour ?? '#6366F1'}22` }}
                    >
                      <div className="h-3 w-3 rounded-full" style={{ backgroundColor: t.category?.colour ?? '#6366F1' }} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-slate-800 dark:text-slate-100">{t.description}</p>
                      <p className="text-xs text-slate-400">{t.category?.name}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <TransactionTypeBadge type={t.type} />
                      <span className="hidden text-sm text-slate-400 sm:block">{formatDate(t.transactionDate)}</span>
                      <span className={`text-sm font-semibold ${t.type === 'income' ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-500 dark:text-red-400'}`}>
                        {t.type === 'expense' ? '−' : '+'}
                        {formatPence(t.amountPence)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  )
}
