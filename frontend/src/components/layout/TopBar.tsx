import { useState, useRef, useEffect } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { LogOut, Settings, ChevronDown } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'

const PAGE_TITLES: Record<string, string> = {
  '/': 'Dashboard',
  '/transactions': 'Transactions',
  '/categories': 'Categories',
  '/settings': 'Settings',
}

function getInitials(name?: string) {
  if (!name) return '?'
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

export function TopBar() {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)

  const title = PAGE_TITLES[location.pathname] ?? 'Mantra'

  // Close dropdown when clicking outside
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 bg-white px-6 dark:border-slate-800 dark:bg-slate-900">
      {/* Page title */}
      <h1 className="text-lg font-semibold text-slate-800 dark:text-slate-100">{title}</h1>

      {/* User menu */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-2.5 rounded-xl px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50 active:scale-95 transition-all duration-150 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          {/* Avatar */}
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-xs font-bold text-white">
            {getInitials(user?.fullName)}
          </div>
          <span className="hidden sm:block max-w-[120px] truncate">{user?.fullName}</span>
          <ChevronDown
            className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
        </button>

        {/* Dropdown */}
        {open && (
          <div className="absolute right-0 top-full z-50 mt-2 w-56 origin-top-right animate-scale-in overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-card-hover dark:border-slate-700 dark:bg-slate-800">
            {/* User info header */}
            <div className="border-b border-slate-100 px-4 py-3 dark:border-slate-700">
              <p className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                {user?.fullName}
              </p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>

            {/* Menu items */}
            <div className="p-1.5">
              <Link
                to="/settings"
                onClick={() => setOpen(false)}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-800 transition-all dark:text-slate-300 dark:hover:bg-slate-700"
              >
                <Settings className="h-4 w-4 text-slate-400" />
                Settings
              </Link>
              <button
                onClick={() => { setOpen(false); logout() }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-slate-600 hover:bg-red-50 hover:text-red-600 transition-all dark:text-slate-300 dark:hover:bg-red-900/30 dark:hover:text-red-400"
              >
                <LogOut className="h-4 w-4 text-slate-400" />
                Sign out
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
