import { Link } from 'react-router'
import {
  ArrowUpRight,
  BookOpen,
  ClipboardList,
  History,
  Hourglass,
  Inbox,
  Megaphone,
  PieChart,
  Plus,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react'
import { getAdminDashboard } from '../../api/dashboard'
import { useFetch } from '../../hooks/useFetch'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../../components/ui/Avatar'
import Badge, { CategoryBadge, StatusBadge } from '../../components/ui/Badge'
import BarList from '../../components/ui/BarList'
import { Card, CardHeader } from '../../components/ui/Card'
import StatCard from '../../components/ui/StatCard'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States'
import { formatDate, formatDateTime, timeAgo } from '../../utils/format'

const statusColors = {
  Pending: { bar: 'bg-amber-400', dot: '#fbbf24' },
  Approved: { bar: 'bg-sky-500', dot: '#0ea5e9' },
  Completed: { bar: 'bg-emerald-500', dot: '#10b981' },
  Rejected: { bar: 'bg-rose-500', dot: '#f43f5e' },
}

// Donut chart drawn with a CSS conic-gradient
function Donut({ data }) {
  const total = Object.values(data).reduce((a, b) => a + b, 0)
  let angle = 0
  const stops = Object.entries(data).map(([status, value]) => {
    const start = angle
    angle += total ? (value / total) * 360 : 0
    return `${statusColors[status].dot} ${start}deg ${angle}deg`
  })

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row">
      <div
        className="relative size-36 shrink-0 rounded-full"
        style={{ background: total ? `conic-gradient(${stops.join(', ')})` : '#e2e8f0' }}
      >
        <div className="absolute inset-4 grid place-items-center rounded-full bg-white">
          <div className="text-center">
            <p className="text-2xl font-bold text-slate-900">{total}</p>
            <p className="text-xs text-slate-500">requests</p>
          </div>
        </div>
      </div>
      <ul className="w-full space-y-2.5">
        {Object.entries(data).map(([status, value]) => (
          <li key={status} className="flex items-center gap-3 text-sm">
            <span className={`size-2.5 rounded-full ${statusColors[status].bar}`} />
            <span className="flex-1 text-slate-600">{status}</span>
            <span className="font-semibold text-slate-900">{value}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function AdminDashboard() {
  const { user } = useAuth()
  const { data, loading, error, reload } = useFetch(getAdminDashboard)

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 rounded-3xl" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    )
  }
  if (error) return <ErrorState message={error} onRetry={reload} />

  const {
    stats,
    requestsByStatus,
    studentsByFaculty,
    popularCourses,
    recentRequests,
    latestAnnouncements,
    recentAuditLogs,
  } = data

  return (
    <div className="space-y-6">
      <title>Admin Dashboard · Student Service Portal</title>
      {/* Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-linear-to-br from-slate-900 via-slate-800 to-indigo-900 p-6 text-white shadow-xl sm:p-8">
        <div className="absolute -right-16 -top-20 size-72 rounded-full bg-indigo-500/30 blur-3xl" />
        <div className="absolute -bottom-24 left-1/3 size-64 rounded-full bg-violet-500/20 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-indigo-200">Admin Dashboard</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Welcome, {user.name}</h1>
            <p className="mt-2 text-slate-300">
              {stats.pendingRequests > 0
                ? `You have ${stats.pendingRequests} pending student request${stats.pendingRequests > 1 ? 's' : ''} waiting for review.`
                : 'All student requests have been reviewed.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/admin/students"
              state={{ openCreate: true }}
              className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-slate-900 shadow-sm transition hover:bg-indigo-50"
            >
              <UserPlus className="size-4" /> Add student
            </Link>
            <Link
              to="/admin/announcements"
              state={{ openCreate: true }}
              className="inline-flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white ring-1 ring-white/20 transition hover:bg-white/20"
            >
              <Plus className="size-4" /> New announcement
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Students" value={stats.students} icon={Users} tone="indigo" hint="Registered in the portal" />
        <StatCard
          label="Courses"
          value={stats.courses}
          icon={BookOpen}
          tone="violet"
          hint={`${stats.registrations} course registrations`}
        />
        <StatCard
          label="Pending requests"
          value={stats.pendingRequests}
          icon={Hourglass}
          tone="amber"
          hint={`${stats.totalRequests} requests in total`}
        />
        <StatCard label="Announcements" value={stats.announcements} icon={Megaphone} tone="emerald" hint="Published notices" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <CardHeader title="Requests by status" subtitle="All document requests" icon={PieChart} />
          <div className="p-5">
            <Donut data={requestsByStatus} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Students by faculty" subtitle={`${stats.students} students`} icon={Users} />
          <div className="p-5">
            <BarList items={studentsByFaculty.map((f) => ({ label: f.faculty, value: f.count }))} />
          </div>
        </Card>
        <Card>
          <CardHeader title="Most popular courses" subtitle="Registrations vs capacity" icon={TrendingUp} />
          <div className="p-5">
            <BarList
              items={popularCourses.map((c) => ({
                label: `${c.code} · ${c.title}`,
                value: c.enrolled,
                max: c.capacity,
                color: c.enrolled >= c.capacity ? 'bg-rose-500' : undefined,
              }))}
            />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Recent requests */}
        <Card className="min-w-0 lg:col-span-2">
          <CardHeader
            title="Recent requests"
            subtitle="Latest document requests from students"
            icon={ClipboardList}
            action={
              <Link
                to="/admin/requests"
                className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-500"
              >
                Manage <ArrowUpRight className="size-4" />
              </Link>
            }
          />
          {recentRequests.length === 0 ? (
            <EmptyState icon={Inbox} title="No requests yet" />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                    <th className="px-5 py-3">Student</th>
                    <th className="px-5 py-3">Request</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentRequests.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50/60">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={r.student?.name || '?'} size="sm" />
                          <div className="min-w-0">
                            <p className="truncate font-medium text-slate-900">{r.student?.name || 'Deleted student'}</p>
                            <p className="font-mono text-xs text-slate-500">{r.student?.regNo}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3">
                        <p className="font-medium text-slate-700">{r.type}</p>
                        <p className="font-mono text-xs text-slate-400">{r.refNo}</p>
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-slate-500">{formatDate(r.createdAt)}</td>
                      <td className="px-5 py-3">
                        <StatusBadge status={r.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Latest announcements */}
        <Card>
          <CardHeader
            title="Latest announcements"
            icon={Megaphone}
            action={
              <Link to="/admin/announcements" className="text-sm font-semibold text-indigo-600 hover:text-indigo-500">
                Manage
              </Link>
            }
          />
          {latestAnnouncements.length === 0 ? (
            <EmptyState icon={Megaphone} title="No announcements yet" message="Published notices will appear here." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {latestAnnouncements.map((a) => (
                <li key={a.id} className="px-5 py-4">
                  <div className="flex items-center justify-between gap-2">
                    <CategoryBadge category={a.category} />
                    <span className="text-xs text-slate-400">{timeAgo(a.createdAt)}</span>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm font-semibold text-slate-900">{a.title}</p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Recent admin activity"
          subtitle="Latest changes made by administrators"
          icon={History}
          action={
            <Link
              to="/admin/audit"
              className="inline-flex items-center gap-1 text-sm font-semibold text-indigo-600 hover:text-indigo-500"
            >
              View history <ArrowUpRight className="size-4" />
            </Link>
          }
        />
        {!recentAuditLogs?.length ? (
          <EmptyState
            icon={History}
            title="No admin activity yet"
            message="Course, student, and request actions will be recorded here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/70">
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Activity</th>
                  <th className="px-5 py-3">Administrator</th>
                  <th className="px-5 py-3">Date and time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentAuditLogs.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <Badge tone="indigo">{record.action}</Badge>
                      <span className="ml-2 text-slate-600">
                        {record.resource} #{record.resourceId} · {record.description}
                      </span>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">{record.adminName}</td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                      {formatDateTime(record.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}
