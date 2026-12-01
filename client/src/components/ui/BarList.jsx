// Simple horizontal bar chart: items = [{ label, value, max?, color? }]
export default function BarList({ items, emptyText = 'No data' }) {
  const max = Math.max(...items.map((i) => i.max ?? i.value), 1)
  if (items.length === 0) return <p className="text-sm text-slate-500">{emptyText}</p>

  return (
    <ul className="space-y-4">
      {items.map((item) => {
        const total = item.max ?? max
        const percent = total ? Math.round((item.value / total) * 100) : 0
        return (
          <li key={item.label}>
            <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
              <span className="truncate font-medium text-slate-700">{item.label}</span>
              <span className="shrink-0 font-semibold text-slate-900">
                {item.value}
                {item.max !== undefined && <span className="font-normal text-slate-400"> / {item.max}</span>}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full rounded-full transition-all duration-700 ${item.color || 'bg-linear-to-r from-indigo-500 to-violet-500'}`}
                style={{ width: `${Math.max(percent, item.value ? 3 : 0)}%` }}
              />
            </div>
          </li>
        )
      })}
    </ul>
  )
}
