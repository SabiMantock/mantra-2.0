import { Sun, Moon, User, Mail, Shield } from 'lucide-react'
import { useAuth } from '@/context/AuthContext'
import { useTheme } from '@/context/ThemeContext'
import { Card } from '@/components/ui/Card'

function SectionHeading({ icon: Icon, title, description }: {
  icon: React.ElementType
  title: string
  description: string
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-950">
        <Icon className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400" />
      </div>
      <div>
        <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</h2>
        <p className="text-xs text-slate-400">{description}</p>
      </div>
    </div>
  )
}

export function SettingsPage() {
  const { user } = useAuth()
  const { theme, setTheme } = useTheme()

  return (
    <div className="max-w-2xl space-y-6 animate-fade-in">

      {/* Profile */}
      <Card>
        <SectionHeading
          icon={User}
          title="Profile"
          description="Your account information"
        />

        <div className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
              Full name
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
              <User className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="text-sm text-slate-700 dark:text-slate-200">{user?.fullName ?? '—'}</span>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium uppercase tracking-wider text-slate-400">
              Email address
            </label>
            <div className="flex items-center gap-3 rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-700 dark:bg-slate-800">
              <Mail className="h-4 w-4 shrink-0 text-slate-400" />
              <span className="text-sm text-slate-700 dark:text-slate-200">{user?.email ?? '—'}</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Security */}
      <Card>
        <SectionHeading
          icon={Shield}
          title="Security"
          description="Manage your password and session"
        />

        <div className="mt-5">
          <div className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-4 py-3.5 dark:border-slate-700 dark:bg-slate-800">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">Password</p>
              <p className="text-xs text-slate-400">Last changed: unknown</p>
            </div>
            <button
              disabled
              className="rounded-xl border border-slate-200 px-3.5 py-1.5 text-xs font-medium text-slate-400 cursor-not-allowed dark:border-slate-700"
              title="Coming soon"
            >
              Change
            </button>
          </div>
        </div>
      </Card>

      {/* Appearance */}
      <Card>
        <SectionHeading
          icon={Sun}
          title="Appearance"
          description="Choose how Mantra looks on your device"
        />

        <div className="mt-5 grid grid-cols-2 gap-3">
          {/* Light */}
          <button
            onClick={() => setTheme('light')}
            className={`group relative overflow-hidden rounded-2xl border-2 p-4 text-left transition-all duration-200
              ${theme === 'light'
                ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/40'
                : 'border-slate-100 bg-slate-50 hover:border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-slate-600'
              }`}
          >
            {/* Mini preview */}
            <div className="mb-3 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex h-2 items-center gap-1 bg-slate-100 px-2">
                <div className="h-1 w-1 rounded-full bg-slate-300" />
                <div className="h-1 w-1 rounded-full bg-slate-300" />
                <div className="h-1 w-1 rounded-full bg-slate-300" />
              </div>
              <div className="flex gap-1 p-1.5">
                <div className="w-4 rounded bg-slate-200" style={{ height: 16 }} />
                <div className="flex-1 space-y-1">
                  <div className="h-1.5 w-3/4 rounded-full bg-slate-200" />
                  <div className="h-1.5 w-1/2 rounded-full bg-slate-100" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  <Sun className="h-3.5 w-3.5" /> Light
                </p>
                <p className="mt-0.5 text-xs text-slate-400">Clean and bright</p>
              </div>
              {theme === 'light' && (
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600">
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 12 12">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </div>
          </button>

          {/* Dark */}
          <button
            onClick={() => setTheme('dark')}
            className={`group relative overflow-hidden rounded-2xl border-2 p-4 text-left transition-all duration-200
              ${theme === 'dark'
                ? 'border-indigo-500 bg-indigo-950/40'
                : 'border-slate-100 bg-slate-50 hover:border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-slate-600'
              }`}
          >
            {/* Mini preview */}
            <div className="mb-3 overflow-hidden rounded-xl border border-slate-700 bg-slate-900 shadow-sm">
              <div className="flex h-2 items-center gap-1 bg-slate-800 px-2">
                <div className="h-1 w-1 rounded-full bg-slate-600" />
                <div className="h-1 w-1 rounded-full bg-slate-600" />
                <div className="h-1 w-1 rounded-full bg-slate-600" />
              </div>
              <div className="flex gap-1 p-1.5">
                <div className="w-4 rounded bg-slate-700" style={{ height: 16 }} />
                <div className="flex-1 space-y-1">
                  <div className="h-1.5 w-3/4 rounded-full bg-slate-700" />
                  <div className="h-1.5 w-1/2 rounded-full bg-slate-800" />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="flex items-center gap-1.5 text-sm font-semibold text-slate-800 dark:text-slate-100">
                  <Moon className="h-3.5 w-3.5" /> Dark
                </p>
                <p className="mt-0.5 text-xs text-slate-400">Easy on the eyes</p>
              </div>
              {theme === 'dark' && (
                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600">
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 12 12">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </div>
              )}
            </div>
          </button>
        </div>
      </Card>
    </div>
  )
}
