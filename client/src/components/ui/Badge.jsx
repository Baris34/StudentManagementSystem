import { cn } from '../../lib/utils.js'

const tone = {
  active: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20',
  'at-risk': 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
  graduated: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-600/20',
  high: 'bg-rose-50 text-rose-700 ring-1 ring-rose-600/20',
  low: 'bg-sky-50 text-sky-700 ring-1 ring-sky-600/20',
}

export function Badge({ value, className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center justify-center rounded-full px-2.5 py-0.5 text-xs font-semibold tracking-wide shadow-sm capitalize transition-colors',
        tone[value] || 'bg-slate-100 text-slate-600 ring-1 ring-slate-500/10',
        className,
      )}
    >
      {value}
    </span>
  )
}
