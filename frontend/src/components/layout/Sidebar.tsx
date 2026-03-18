import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  ArrowLeftRight,
  Tag,
  TrendingUp,
  Settings,
  ChevronLeft,
} from 'lucide-react'
import { clsx } from 'clsx'

const NAV_ITEMS = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/transactions', icon: ArrowLeftRight, label: 'Transactions', end: false },
  { to: '/categories', icon: Tag, label: 'Categories', end: false },
]

const BOTTOM_ITEMS = [
  { to: '/settings', icon: Settings, label: 'Settings', end: false },
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
}

export function Sidebar({ collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className={clsx(
        'relative flex h-screen shrink-0 flex-col border-r border-slate-100 bg-white shadow-sidebar',
        'transition-[width] duration-300 ease-in-out',
        'dark:border-slate-800 dark:bg-slate-900',
        collapsed ? 'w-16' : 'w-60',
      )}
    >
      {/* Brand */}
      <div className="flex h-16 items-center gap-2.5 overflow-hidden px-4">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600">
          <TrendingUp className="h-4 w-4 text-white" />
        </div>
        <span
          className={clsx(
            'whitespace-nowrap text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100',
            'transition-[opacity,width] duration-200',
            collapsed ? 'w-0 opacity-0' : 'w-auto opacity-100',
          )}
        >
          Mantra
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-hidden px-2 py-4">
        {!collapsed && (
          <p className="mb-2 px-3 text-[10px] font-semibold uppercase tracking-widest text-slate-400 dark:text-slate-600">
            Menu
          </p>
        )}
        <ul className="space-y-0.5">
          {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                    collapsed && 'justify-center px-0',
                    isActive
                      ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={clsx(
                        'h-[18px] w-[18px] shrink-0',
                        isActive
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-400 dark:text-slate-500',
                      )}
                    />
                    <span
                      className={clsx(
                        'whitespace-nowrap transition-[opacity,width] duration-200',
                        collapsed ? 'w-0 overflow-hidden opacity-0' : 'w-auto opacity-100',
                      )}
                    >
                      {label}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Bottom nav (Settings) */}
      <div className="border-t border-slate-100 px-2 py-3 dark:border-slate-800">
        <ul className="space-y-0.5">
          {BOTTOM_ITEMS.map(({ to, icon: Icon, label, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                title={collapsed ? label : undefined}
                className={({ isActive }) =>
                  clsx(
                    'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150',
                    collapsed && 'justify-center px-0',
                    isActive
                      ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400'
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={clsx(
                        'h-[18px] w-[18px] shrink-0',
                        isActive
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-400 dark:text-slate-500',
                      )}
                    />
                    <span
                      className={clsx(
                        'whitespace-nowrap transition-[opacity,width] duration-200',
                        collapsed ? 'w-0 overflow-hidden opacity-0' : 'w-auto opacity-100',
                      )}
                    >
                      {label}
                    </span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>

        {/* Collapse toggle */}
        <button
          onClick={onToggle}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          className={clsx(
            'mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400',
            'hover:bg-slate-50 hover:text-slate-600 transition-all duration-150',
            'dark:hover:bg-slate-800 dark:hover:text-slate-300',
            collapsed && 'justify-center px-0',
          )}
        >
          <ChevronLeft
            className={clsx(
              'h-[18px] w-[18px] shrink-0 transition-transform duration-300',
              collapsed && 'rotate-180',
            )}
          />
          <span
            className={clsx(
              'whitespace-nowrap transition-[opacity,width] duration-200',
              collapsed ? 'w-0 overflow-hidden opacity-0' : 'w-auto opacity-100',
            )}
          >
            Collapse
          </span>
        </button>
      </div>
    </aside>
  )
}
