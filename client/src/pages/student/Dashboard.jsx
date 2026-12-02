import { useState } from 'react'
import { Link } from 'react-router'
import {
  ArrowRight,
  ArrowUpRight,
  BookMarked,
  BookOpen,
  CalendarDays,
  CalendarClock,
  FileText,
  GraduationCap,
  Hourglass,
  Library,
  Megaphone,
  Sparkles,
} from 'lucide-react'
import { getStudentDashboard } from '../../api/dashboard'
import { useFetch } from '../../hooks/useFetch'
import { Card, CardHeader } from '../../components/ui/Card'
import StatCard from '../../components/ui/StatCard'
import { CategoryBadge, StatusBadge } from '../../components/ui/Badge'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States'
import { formatDate, timeAgo } from '../../utils/format'

const quickActions = [
  { to: '/courses', label: 'Register for courses', icon: BookOpen, tone: 'bg-indigo-50 text-indigo-600' },
  { to: '/library', label: 'Search the library', icon: Library, tone: 'bg-emerald-50 text-emerald-600' },
  { to: '/requests', label: 'Request a document', icon: FileText, tone: 'bg-amber-50 text-amber-600' },
  { to: '/announcements', label: 'Read announcements', icon: Megaphone, tone: 'bg-rose-50 text-rose-600' },
]

const announcementVisuals = {
  General: 'from-slate-500 to-slate-700',
  Academic: 'from-indigo-500 to-violet-600',
  Exams: 'from-rose-500 to-orange-500',
  Events: 'from-fuchsia-500 to-pink-600',
  Library: 'from-emerald-500 to-teal-600',
}

function greeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-44 rounded-3xl" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-28 rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  )
}

export default function Dashboard() {
  const { data, loading, error, reload } = useFetch(getStudentDashboard)
  const [hello] = useState(greeting)

  if (loading) return <DashboardSkeleton />
  if (error) return <ErrorState message={error} onRetry={reload} />

  const { student, stats, myCourses, recentRequests, announcements, reservations, libraryStatus } = data

  return (
    <div className="space-y-6">
      <title>Dashboard · Student Service Portal</title>
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-indigo-600 via-indigo-600 to-violet-600 p-6 text-white shadow-xl shadow-indigo-500/20 sm:p-8">
        <div className="absolute -right-10 -top-16 size-64 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-20 right-40 size-56 rounded-full bg-fuchsia-400/20 blur-2xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-medium ring-1 ring-white/20">
              <Sparkles className="size-3.5" /> Semester 1 · 2026/2027
            </p>
            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              {hello}, {student.name.split(' ')[0]}!
            </h1>
            <p className="mt-2 max-w-xl text-indigo-100">
              {student.degree} · Year {student.year} · Faculty of {student.faculty}
            </p>
          </div>
          <div className="flex gap-3">
            <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/15 backdrop-blur">
              <p className="text-xs text-indigo-200">Registration No.</p>
              <p className="mt-0.5 font-mono text-lg font-semibold">{student.regNo}</p>
            </div>
            <div className="rounded-2xl bg-white/10 px-5 py-3 ring-1 ring-white/15 backdrop-blur">
              <p className="text-xs text-indigo-200">Status</p>
              <p className="mt-0.5 text-lg font-semibold">{student.status}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Registered courses" value={stats.courses} icon={BookOpen} tone="indigo" hint="This semester" />
        <StatCard label="Total credits" value={stats.credits} icon={GraduationCap} tone="violet" hint="From registered courses" />
        <StatCard
          label="Pending requests"
          value={stats.pendingRequests}
          icon={Hourglass}
          tone="amber"
          hint={`${stats.totalRequests} requests in total`}
        />
        <StatCard
          label="Book reservations"
          value={stats.reservations ?? 'Offline'}
          icon={BookMarked}
          tone="emerald"
          hint="From the Library SOAP service"
        />
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {quickActions.map(({ to, label, icon: Icon, tone }) => (
          <Link
            key={to}
            to={to}
            className="group flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
          >
            <div className={`grid size-10 shrink-0 place-items-center rounded-xl ${tone}`}>
              <Icon className="size-5" />
            </div>
            <span className="flex-1 text-sm font-semibold text-slate-700">{label}</span>
            <ArrowUpRight className="size-4 text-slate-300 transition group-hover:text-indigo-500" />
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Announcements */}
        <Card className="group overflow-hidden lg:col-span-2">
          <div className="relative overflow-hidden bg-linear-to-br from-slate-950 via-indigo-950 to-violet-900 px-5 py-5 text-white sm:px-6">
            <div className="absolute -right-8 -top-14 size-40 rounded-full bg-indigo-400/20 blur-2xl transition duration-500 group-hover:scale-125" />
            <div className="absolute -bottom-16 left-1/3 size-36 rounded-full bg-fuchsia-400/15 blur-2xl" />
            <div className="relative flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15 backdrop-blur">
                  <Megaphone className="size-5 text-indigo-200" />
                </div>
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200">Stay in the loop</p>
                  <h3 className="mt-1 text-lg font-bold tracking-tight">Latest announcements</h3>
                  <p className="mt-1 text-sm text-indigo-100/70">News and notices from the university</p>
                </div>
              </div>
              <Link
                to="/announcements"
                className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-white/15 transition hover:bg-white/20"
              >
                View all <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </div>

          {announcements.length === 0 ? (
            <EmptyState icon={Megaphone} title="No announcements yet" message="Check back soon for university news." />
          ) : (
            <div>
              {(() => {
                const [featured, ...rest] = announcements
                const accent = announcementVisuals[featured.category] || announcementVisuals.General

                return (
                  <>
                    <div className="relative overflow-hidden border-b border-slate-100 p-5 sm:p-6">
                      <div className={`absolute inset-y-0 left-0 w-1 bg-linear-to-b ${accent}`} />
                      <div className="flex gap-4">
                        <div className={`grid size-12 shrink-0 place-items-center rounded-2xl bg-linear-to-br ${accent} text-white shadow-lg shadow-indigo-900/10`}>
                          <Megaphone className="size-5" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <CategoryBadge category={featured.category} />
                            {featured.priority === 'High' && (
                              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-rose-600">
                                Important
                              </span>
                            )}
                            <span className="ml-auto text-xs font-medium text-slate-400">{timeAgo(featured.createdAt)}</span>
                          </div>
                          <p className="mt-3 text-lg font-bold leading-snug text-slate-900">{featured.title}</p>
                          <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-slate-500">{featured.message}</p>
                          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400">
                            <CalendarDays className="size-3.5" /> Published {formatDate(featured.createdAt)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {rest.length > 0 && (
                      <ul className="divide-y divide-slate-100">
                        {rest.map((a) => (
                          <li key={a.id} className="group/item flex items-center gap-3 px-5 py-3.5 transition hover:bg-slate-50 sm:px-6">
                            <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600 transition group-hover/item:bg-indigo-100">
                              <Megaphone className="size-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2">
                                <CategoryBadge category={a.category} />
                                {a.priority === 'High' && <span className="size-1.5 rounded-full bg-rose-500" title="Important" />}
                              </div>
                              <p className="mt-1 truncate text-sm font-semibold text-slate-800">{a.title}</p>
                            </div>
                            <span className="shrink-0 text-xs text-slate-400">{timeAgo(a.createdAt)}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </>
                )
              })()}
            </div>
          )}
        </Card>

        {/* My courses */}
        <Card>
          <CardHeader
            title="My courses"
            subtitle={`${stats.courses} courses · ${stats.credits} credits`}
            icon={BookOpen}
          />
          {myCourses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No courses yet"
              message="Register for your courses for this semester."
              action={
                <Link to="/courses" className="text-sm font-semibold text-indigo-600">
                  Browse courses →
                </Link>
              }
            />
          ) : (
            <ul className="space-y-2 p-3">
              {myCourses.map((c) => (
                <li key={c.id} className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-slate-50">
                  <div className="grid size-11 shrink-0 place-items-center rounded-xl bg-indigo-50 text-[11px] font-bold text-indigo-700">
                    {c.code.split(' ')[0]}
                    <br />
                    {c.code.split(' ')[1]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{c.title}</p>
                    <p className="flex items-center gap-1 text-xs text-slate-500">
                      <CalendarClock className="size-3" /> {c.schedule}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-slate-400">{c.credits} cr</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Requests */}
        <Card>
          <CardHeader
            title="Recent requests"
            subtitle="Letters, transcripts and certificates"
            icon={FileText}
            action={
              <Link to="/requests" className="text-sm font-semibold text-indigo-600 hover:text-indigo-500">
                New request
              </Link>
            }
          />
          {recentRequests.length === 0 ? (
            <EmptyState icon={FileText} title="No requests" message="You have not made any requests yet." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {recentRequests.map((r) => (
                <li key={r.id} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{r.type}</p>
                    <p className="text-xs text-slate-500">
                      <span className="font-mono">{r.refNo}</span> · {formatDate(r.createdAt)}
                    </p>
                  </div>
                  <StatusBadge status={r.status} />
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Library */}
        <Card>
          <CardHeader
            title="Library reservations"
            subtitle="Loaded from the Library SOAP web service"
            icon={BookMarked}
            action={
              <Link to="/library" className="text-sm font-semibold text-indigo-600 hover:text-indigo-500">
                Library
              </Link>
            }
          />
          {libraryStatus === 'down' ? (
            <EmptyState
              icon={Library}
              title="Library service offline"
              message="The Library SOAP service is not reachable right now."
            />
          ) : reservations.length === 0 ? (
            <EmptyState
              icon={BookMarked}
              title="No active reservations"
              message="Search the library catalogue and reserve a book."
              action={
                <Link to="/library" className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600">
                  Search books <ArrowRight className="size-4" />
                </Link>
              }
            />
          ) : (
            <ul className="divide-y divide-slate-100">
              {reservations.map((r) => (
                <li key={r.reservationId} className="flex items-center gap-4 px-5 py-3.5">
                  <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
                    <BookMarked className="size-4.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">{r.title}</p>
                    <p className="text-xs text-slate-500">Collect by {formatDate(r.collectBy)}</p>
                  </div>
                  <span className="font-mono text-xs text-slate-400">{r.reservationId}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  )
}
