import { cn } from '../../lib/utils.js'

export function InputField({ label, error, className, ...props }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
      <span>{label}</span>
      <input
        className={cn(
          'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-indigo-200 transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 disabled:bg-slate-100',
          className,
        )}
        {...props}
      />
      {error ? <span className="text-xs text-rose-600">{error}</span> : null}
    </label>
  )
}

export function SelectField({ label, error, className, children, ...props }) {
  return (
    <label className="flex flex-col gap-1.5 text-sm font-medium text-slate-700">
      <span>{label}</span>
      <select
        className={cn(
          'rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none ring-indigo-200 transition focus:border-indigo-500 focus:ring-2 disabled:bg-slate-100',
          className,
        )}
        {...props}
      >
        {children}
      </select>
      {error ? <span className="text-xs text-rose-600">{error}</span> : null}
    </label>
  )
}
