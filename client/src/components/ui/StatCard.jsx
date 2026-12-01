const tones = {
  indigo: 'from-indigo-500 to-indigo-600 shadow-indigo-500/30',
  violet: 'from-violet-500 to-violet-600 shadow-violet-500/30',
  emerald: 'from-emerald-500 to-emerald-600 shadow-emerald-500/30',
  amber: 'from-amber-400 to-amber-500 shadow-amber-500/30',
  rose: 'from-rose-500 to-rose-600 shadow-rose-500/30',
  sky: 'from-sky-500 to-sky-600 shadow-sky-500/30',
}

export default function StatCard({ label, value, icon: Icon, tone = 'indigo', hint }) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm shadow-slate-200/50 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value ?? '–'}</p>
          {hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
        </div>
        {Icon && (
          <div
            className={`grid size-11 place-items-center rounded-xl bg-linear-to-br text-white shadow-lg ${tones[tone]}`}
          >
            <Icon className="size-5" />
          </div>
        )}
      </div>
    </div>
  )
}
