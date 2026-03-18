import { Outlet } from 'react-router-dom'
import { TrendingUp } from 'lucide-react'

export function AuthLayout() {
  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Left decorative panel */}
      <div className="hidden lg:flex lg:w-[45%] flex-col justify-between bg-gradient-to-br from-indigo-600 via-indigo-700 to-violet-800 p-12">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold text-white">Mantra</span>
        </div>

        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-4xl font-bold leading-tight text-white">
              Your finances,<br />finally clear.
            </h2>
            <p className="text-base text-indigo-200">
              Track income, analyse spending, and get AI-powered insights — all in one place.
            </p>
          </div>

          {/* Stat pills */}
          <div className="flex flex-wrap gap-3">
            {[
              { label: 'Insights daily', value: 'AI' },
              { label: 'All categories', value: '12+' },
              { label: 'Always secure', value: '🔒' },
            ].map((s) => (
              <div
                key={s.label}
                className="flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 backdrop-blur-sm"
              >
                <span className="text-sm font-semibold text-white">{s.value}</span>
                <span className="text-sm text-indigo-200">{s.label}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-indigo-300">© 2026 Mantra · Financial clarity starts here</p>
      </div>

      {/* Right form panel */}
      <div className="flex flex-1 items-center justify-center p-6">
        <div className="w-full max-w-md animate-slide-up">
          {/* Mobile logo */}
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold text-slate-800">Mantra</span>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  )
}
