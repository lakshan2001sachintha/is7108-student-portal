const tones = {
  slate: 'bg-slate-100 text-slate-700 ring-slate-500/10',
  indigo: 'bg-indigo-50 text-indigo-700 ring-indigo-600/15',
  violet: 'bg-violet-50 text-violet-700 ring-violet-600/15',
  sky: 'bg-sky-50 text-sky-700 ring-sky-600/15',
  emerald: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  amber: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  rose: 'bg-rose-50 text-rose-700 ring-rose-600/15',
  fuchsia: 'bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-600/15',
}

export default function Badge({ tone = 'slate', dot = false, className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${tones[tone]} ${className}`}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

const statusTones = {
  Pending: 'amber',
  Approved: 'sky',
  Completed: 'emerald',
  Rejected: 'rose',
  Reserved: 'indigo',
  Cancelled: 'slate',
  Active: 'emerald',
  Inactive: 'slate',
  Graduated: 'violet',
}

export function StatusBadge({ status }) {
  return (
    <Badge tone={statusTones[status] || 'slate'} dot>
      {status}
    </Badge>
  )
}

const categoryTones = {
  General: 'slate',
  Academic: 'indigo',
  Exams: 'rose',
  Events: 'fuchsia',
  Library: 'emerald',
}

export function CategoryBadge({ category }) {
  return <Badge tone={categoryTones[category] || 'slate'}>{category}</Badge>
}
