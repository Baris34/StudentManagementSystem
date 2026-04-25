import { cn } from '../../lib/utils.js'

export function StatCard({ label, value, icon: Icon, hint }) {
  return (
    <article className="surface-card group relative overflow-hidden p-5 transition-all duration-300 hover:shadow-md hover:-translate-y-0.5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
        </div>
        {Icon ? (
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 transition-colors group-hover:bg-indigo-100 group-hover:text-indigo-700">
            <Icon className="h-6 w-6" />
          </div>
        ) : null}
      </div>
      {hint ? <p className="mt-2 text-xs font-medium text-slate-500">{hint}</p> : null}
      <div className="absolute bottom-0 left-0 h-1 w-0 bg-gradient-to-r from-indigo-500 to-violet-500 transition-all duration-500 group-hover:w-full" />
    </article>
  )
}
