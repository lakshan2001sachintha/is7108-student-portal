import { useState } from 'react'
import { BookOpen, CalendarClock, Check, Layers, Search, UserRound, X } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '../../api/client'
import { dropCourse, getCourses, registerForCourse } from '../../api/courses'
import { useDebounce } from '../../hooks/useDebounce'
import { useFetch } from '../../hooks/useFetch'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Input } from '../../components/ui/FormFields'
import PageHeader from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States'
import Tabs from '../../components/ui/Tabs'
import SeatBar from '../../components/courses/SeatBar'

function CourseCard({ course, busy, onRegister, onDrop }) {
  return (
    <Card className="flex flex-col border-violet-200 bg-violet-100! p-6 shadow-sm shadow-slate-200/60 transition duration-200 hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-lg hover:shadow-slate-200/70">
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold tracking-wide text-slate-700">
          {course.code}
        </span>
        <div className="flex items-center gap-2">
          {course.isRegistered && (
            <Badge tone="emerald">
              <Check className="size-3" /> Registered
            </Badge>
          )}
          <Badge tone="slate">{course.credits} credits</Badge>
        </div>
      </div>

      <h3 className="mt-5 text-lg font-semibold leading-snug tracking-tight text-slate-900">{course.title}</h3>
      <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-slate-500">{course.description}</p>

      <dl className="mt-5 space-y-3 border-t border-slate-200/70 pt-5 text-sm leading-relaxed text-slate-600">
        <div className="flex items-center gap-3">
          <UserRound className="size-4 shrink-0 text-slate-400" /> {course.lecturer}
        </div>
        <div className="flex items-center gap-3">
          <CalendarClock className="size-4 shrink-0 text-slate-400" /> {course.schedule}
        </div>
        <div className="flex items-center gap-3">
          <Layers className="size-4 shrink-0 text-slate-400" /> {course.semester}
        </div>
      </dl>

      <div className="mt-5">
        <SeatBar enrolled={course.enrolled} capacity={course.capacity} />
      </div>

      <div className="mt-5 flex-1 content-end">
        {course.isRegistered ? (
          <Button variant="secondary" icon={X} className="w-full" loading={busy} onClick={() => onDrop(course)}>
            Drop course
          </Button>
        ) : course.isFull ? (
          <Button variant="secondary" className="w-full" disabled>
            Course full
          </Button>
        ) : (
          <Button className="w-full" loading={busy} onClick={() => onRegister(course)}>
            Register
          </Button>
        )}
      </div>
    </Card>
  )
}

export default function Courses() {
  const [tab, setTab] = useState('all')
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)
  const [busyId, setBusyId] = useState(null)
  const [toDrop, setToDrop] = useState(null)

  const { data: courses, loading, error, reload, setData } = useFetch(
    () => getCourses(debouncedSearch.trim()),
    [debouncedSearch],
  )

  // Replace one course in the list with the updated version returned by the API
  const replaceCourse = (updated) =>
    setData((list) => list.map((c) => (c.id === updated.id ? updated : c)))

  async function handleRegister(course) {
    setBusyId(course.id)
    try {
      const res = await registerForCourse(course.id) // POST /api/courses/:id/register
      replaceCourse(res.data)
      toast.success(res.message)
    } catch (err) {
      toast.error(getErrorMessage(err))
      reload({ silent: true })
    } finally {
      setBusyId(null)
    }
  }

  async function handleDrop() {
    const course = toDrop
    setBusyId(course.id)
    try {
      const res = await dropCourse(course.id) // DELETE /api/courses/:id/register
      replaceCourse(res.data)
      toast.success(res.message)
      setToDrop(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setBusyId(null)
    }
  }

  const list = courses || []
  const mine = list.filter((c) => c.isRegistered)
  const shown = tab === 'my' ? mine : list
  const credits = mine.reduce((sum, c) => sum + c.credits, 0)

  return (
    <>
      <PageHeader
        title="Courses"
        description="Browse the course catalogue and register for your courses."
        actions={
          <div className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm shadow-sm">
            <span>
              <span className="font-bold text-slate-900">{mine.length}</span>{' '}
              <span className="text-slate-500">registered</span>
            </span>
            <span className="h-4 w-px bg-slate-200" />
            <span>
              <span className="font-bold text-slate-900">{credits}</span> <span className="text-slate-500">credits</span>
            </span>
          </div>
        }
      />

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'all', label: 'All courses', count: list.length },
            { value: 'my', label: 'My courses', count: mine.length },
          ]}
        />
        <div className="w-full sm:w-80">
          <Input
            icon={Search}
            placeholder="Search by code, title or lecturer"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {loading ? (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-80 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : shown.length === 0 ? (
        <Card>
          <EmptyState
            icon={BookOpen}
            title={tab === 'my' ? 'You have not registered for any courses' : 'No courses found'}
            message={tab === 'my' ? 'Go to "All courses" to register.' : 'Try a different search term.'}
          />
        </Card>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {shown.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              busy={busyId === course.id}
              onRegister={handleRegister}
              onDrop={setToDrop}
            />
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(toDrop)}
        onClose={() => setToDrop(null)}
        onConfirm={handleDrop}
        loading={busyId === toDrop?.id}
        title="Drop this course?"
        message={toDrop && `You will be removed from ${toDrop.code} – ${toDrop.title}. You can register again later if seats are available.`}
        confirmText="Drop course"
      />
    </>
  )
}
