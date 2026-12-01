// Progress bar showing how many seats of a course are taken
export default function SeatBar({ enrolled, capacity }) {
  const percent = Math.min(Math.round((enrolled / capacity) * 100), 100)
  const color = percent >= 100 ? 'bg-rose-500' : percent >= 75 ? 'bg-amber-500' : 'bg-emerald-500'

  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="font-medium text-slate-600">
          {enrolled}/{capacity} seats taken
        </span>
        <span className={percent >= 100 ? 'font-semibold text-rose-600' : 'text-slate-500'}>
          {percent >= 100 ? 'Full' : `${capacity - enrolled} left`}
        </span>
      </div>
      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-100">
        <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${percent}%` }} />
      </div>
    </div>
  )
}
