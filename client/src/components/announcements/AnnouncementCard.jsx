import { BookOpen, CalendarDays, GraduationCap, Library, Megaphone, PartyPopper } from 'lucide-react'
import { CategoryBadge } from '../ui/Badge'
import { Card } from '../ui/Card'
import { formatDateTime, timeAgo } from '../../utils/format'

const categoryStyle = {
  General: { icon: Megaphone, tone: 'bg-slate-100 text-slate-600' },
  Academic: { icon: GraduationCap, tone: 'bg-indigo-50 text-indigo-600' },
  Exams: { icon: BookOpen, tone: 'bg-rose-50 text-rose-600' },
  Events: { icon: PartyPopper, tone: 'bg-fuchsia-50 text-fuchsia-600' },
  Library: { icon: Library, tone: 'bg-emerald-50 text-emerald-600' },
}

export default function AnnouncementCard({ announcement: a, actions }) {
  const { icon: Icon, tone } = categoryStyle[a.category] || categoryStyle.General
  const important = a.priority === 'High'

  return (
    <Card className={`relative overflow-hidden p-5 ${important ? 'ring-1 ring-rose-200' : ''}`}>
      {important && <div className="absolute inset-y-0 left-0 w-1 bg-linear-to-b from-rose-500 to-orange-400" />}
      <div className="flex gap-4">
        <div className={`grid size-11 shrink-0 place-items-center rounded-xl ${tone}`}>
          <Icon className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <CategoryBadge category={a.category} />
            {important && (
              <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                Important
              </span>
            )}
            <span className="ml-auto text-xs text-slate-400" title={formatDateTime(a.createdAt)}>
              {timeAgo(a.createdAt)}
            </span>
          </div>
          <h3 className="mt-2 text-lg font-semibold text-slate-900">{a.title}</h3>
          <p className="mt-1.5 whitespace-pre-line text-sm leading-relaxed text-slate-600">{a.message}</p>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-1.5 text-xs text-slate-400">
              <CalendarDays className="size-3.5" /> {formatDateTime(a.createdAt)} · by {a.author}
            </p>
            {actions}
          </div>
        </div>
      </div>
    </Card>
  )
}
