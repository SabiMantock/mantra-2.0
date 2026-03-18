import { type LucideIcon } from 'lucide-react'

interface EmptyStateProps {
  icon: LucideIcon
  title: string
  description: string
  action?: { label: string; onClick: () => void }
}

export function EmptyState({ icon: Icon, title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center animate-fade-in">
      <div className="mb-4 rounded-2xl bg-indigo-50 p-5">
        <Icon className="h-8 w-8 text-indigo-500" />
      </div>
      <h3 className="mb-2 text-base font-semibold text-slate-800">{title}</h3>
      <p className="mb-6 max-w-xs text-sm text-slate-400">{description}</p>
      {action && (
        <button
          onClick={action.onClick}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 active:scale-95 transition-all duration-150"
        >
          {action.label}
        </button>
      )}
    </div>
  )
}
