import { cn } from '../../lib/utils.js'

export function Card({ className, children }) {
  return <section className={cn('rounded-[1.25rem] border border-slate-200/60 bg-white/90 p-6 shadow-sm backdrop-blur-xl transition-shadow hover:shadow-md', className)}>{children}</section>
}
