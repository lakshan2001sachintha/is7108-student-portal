import { Check, X } from 'lucide-react'

// Small stepper: Submitted -> Approved -> Completed (or Rejected)
export default function RequestProgress({ status }) {
  const rejected = status === 'Rejected'
  const reached = { Pending: 1, Approved: 2, Completed: 3, Rejected: 2 }[status] || 1
  const steps = ['Submitted', rejected ? 'Rejected' : 'Approved', 'Completed']

  return (
    <ol className="flex items-center">
      {steps.map((label, i) => {
        const done = i < reached
        const isRejectedStep = rejected && i === 1
        return (
          <li key={label} className="flex flex-1 items-center last:flex-none">
            <div className="flex items-center gap-2">
              <span
                className={`grid size-6 place-items-center rounded-full text-[11px] font-bold ${
                  isRejectedStep
                    ? 'bg-rose-500 text-white'
                    : done
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-400'
                }`}
              >
                {isRejectedStep ? <X className="size-3.5" /> : done ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span className={`hidden text-xs font-medium sm:inline ${done ? 'text-slate-700' : 'text-slate-400'}`}>{label}</span>
            </div>
            {i < steps.length - 1 && (
              <span className={`mx-2 h-0.5 flex-1 rounded ${i + 1 < reached && !rejected ? 'bg-indigo-600' : 'bg-slate-200'}`} />
            )}
          </li>
        )
      })}
    </ol>
  )
}
