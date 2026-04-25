export function cn(...classes) {
  return classes.filter(Boolean).join(' ')
}

export function formatPercent(value) {
  const parsed = Number(value)
  if (Number.isNaN(parsed)) return '0%'
  return `${parsed.toFixed(1)}%`
}

export function formatDate(value) {
  if (!value) return '-'
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  }).format(new Date(value))
}

export function average(values) {
  if (!values.length) return 0
  return values.reduce((sum, item) => sum + Number(item || 0), 0) / values.length
}

export function getInitials(name) {
  if (!name) return '?'
  const parts = name.split(' ').filter(Boolean)
  return parts.slice(0, 2).map((p) => p[0]).join('').toUpperCase()
}
