import { BarChart3, BrainCircuit, BookOpenCheck, GraduationCap, LayoutDashboard, LogOut, Moon, Sun, Users } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useTheme } from '../context/ThemeContext.jsx'
import { cn } from '../lib/utils.js'

const navItems = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'teacher'] },
  { to: '/my-dashboard', label: 'My Dashboard', icon: LayoutDashboard, roles: ['student'] },
  { to: '/students', label: 'Students', icon: Users, roles: ['admin', 'teacher'] },
  { to: '/exams', label: 'Exams & Tests', icon: BookOpenCheck, roles: ['admin', 'teacher'] },
  { to: '/ai-insights', label: 'AI Insights', icon: BrainCircuit, roles: ['admin', 'teacher'] },
]

export function AppLayout() {
  const { user, logout } = useAuth()
  const { theme, toggleTheme } = useTheme()

  const filteredNavItems = navItems.filter(item => item.roles.includes(user?.role))

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      <aside className="hidden w-72 flex-col bg-slate-900 px-5 py-6 shadow-xl lg:flex relative overflow-hidden dark:bg-slate-900/95 border-r border-slate-800">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-500/10 to-transparent pointer-events-none" />
        
        <div className="relative mb-8 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-500/30">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold tracking-wider text-slate-400 uppercase">Student Suite</p>
            <p className="text-sm font-semibold text-white tracking-wide">Control Center</p>
          </div>
        </div>

        <nav className="relative space-y-1.5 mt-2">
          {filteredNavItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-200',
                  isActive 
                    ? 'bg-indigo-500/15 text-indigo-300 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.05)]' 
                    : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200',
                )
              }
            >
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <div className="flex-1 pb-20 lg:pb-0 bg-slate-50/50 dark:bg-slate-950/50 transition-colors duration-300">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200/60 dark:border-slate-800/60 bg-white/80 dark:bg-slate-900/80 px-5 py-4 backdrop-blur-xl md:px-8">
          <div className="flex items-center gap-4">
            <div className="hidden h-10 w-10 items-center justify-center rounded-full bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 md:flex">
              {user?.fullName?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div>
              <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">Welcome back</p>
              <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{user?.fullName}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-indigo-100 dark:border-indigo-900/30 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 sm:inline-block">
              {user?.role}
            </span>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm ring-1 ring-inset ring-slate-300 dark:ring-slate-700 transition-all hover:bg-slate-50 dark:hover:bg-slate-700"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex h-9 items-center gap-2 rounded-xl bg-white dark:bg-slate-800 px-4 text-sm font-medium text-slate-600 dark:text-slate-300 shadow-sm ring-1 ring-inset ring-slate-300 dark:ring-slate-700 transition-all hover:bg-slate-50 dark:hover:bg-slate-700"
            >
              <LogOut className="h-4 w-4 text-slate-400 dark:text-slate-400" /> <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-7xl p-4 md:p-8 pt-6">
          <div className="mb-4 flex items-center gap-2 rounded-lg border border-sky-100 dark:border-sky-900/30 bg-sky-50 dark:bg-sky-900/20 px-3 py-2 text-xs text-sky-700 dark:text-sky-400 lg:hidden">
            <BarChart3 className="h-4 w-4" />
            Use the bottom menu for quick navigation.
          </div>
          <Outlet />
        </main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 p-2 backdrop-blur lg:hidden">
        <div className="mx-auto flex justify-around">
          {filteredNavItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-1 rounded-lg px-2 py-2 text-[11px] font-medium transition',
                  isActive 
                    ? 'bg-sky-50 dark:bg-indigo-900/30 text-sky-700 dark:text-indigo-400' 
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800',
                )
              }
            >
              <Icon className="h-5 w-5" />
              <span className="sr-only sm:not-sr-only">{label}</span>
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
