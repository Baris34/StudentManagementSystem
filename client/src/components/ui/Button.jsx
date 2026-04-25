import { cn } from '../../lib/utils.js'

const variantStyles = {
  primary: 'bg-slate-900 text-white hover:bg-slate-800 disabled:bg-slate-300 shadow-sm shadow-slate-900/10 ring-1 ring-inset ring-slate-900/10',
  secondary: 'border border-slate-200/80 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 shadow-sm',
  danger: 'bg-rose-600 text-white hover:bg-rose-500 disabled:bg-rose-300 shadow-sm shadow-rose-600/10 ring-1 ring-inset ring-rose-600/10',
}

export function Button({ className, variant = 'primary', busy = false, children, ...props }) {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center rounded-[10px] px-4 py-2 text-sm font-semibold tracking-wide transition-all duration-200 disabled:cursor-not-allowed hover:-translate-y-[1px]',
        variantStyles[variant],
        className,
      )}
      disabled={props.disabled || busy}
      {...props}
    >
      {busy ? 'Please wait...' : children}
    </button>
  )
}
