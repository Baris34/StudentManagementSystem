import { AlertTriangle, CheckCircle2, LoaderCircle } from 'lucide-react'
import { Button } from './Button.jsx'

export function StateView({
  state,
  title,
  description,
  actionLabel,
  onAction,
}) {
  const icon =
    state === 'loading' ? (
      <LoaderCircle className="h-6 w-6 animate-spin text-indigo-600" />
    ) : state === 'error' ? (
      <AlertTriangle className="h-6 w-6 text-rose-600" />
    ) : (
      <CheckCircle2 className="h-6 w-6 text-emerald-600" />
    )

  return (
    <div className="surface-card flex min-h-52 flex-col items-center justify-center gap-3 p-6 text-center">
      {icon}
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      <p className="max-w-md text-sm text-slate-600">{description}</p>
      {actionLabel ? (
        <Button variant={state === 'error' ? 'danger' : 'secondary'} onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  )
}
