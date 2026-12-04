import { useState } from 'react'
import { BookOpen, Pencil, Plus, Search, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '../../api/client'
import { deleteCourse, getCourseStudents, getCourses } from '../../api/courses'
import { useDebounce } from '../../hooks/useDebounce'
import { useFetch } from '../../hooks/useFetch'
import Avatar from '../../components/ui/Avatar'
import Button from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Input } from '../../components/ui/FormFields'
import Modal from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, Spinner } from '../../components/ui/States'
import SeatBar from '../../components/courses/SeatBar'
import CourseFormModal from '../../components/courses/CourseFormModal'
import { formatDate } from '../../utils/format'

function RegisteredStudentsModal({ course, onClose }) {
  const { data, loading, error } = useFetch(() => getCourseStudents(course.id), [course.id])

  return (
    <Modal open onClose={onClose} title="Registered students" subtitle={`${course.code} · ${course.title}`}>
      {loading ? (
        <div className="grid place-items-center py-10">
          <Spinner />
        </div>
      ) : error ? (
        <p className="text-sm text-rose-600">{error}</p>
      ) : data.length === 0 ? (
        <EmptyState icon={Users} title="No students registered yet" />
      ) : (
        <ul className="divide-y divide-slate-100">
          {data.map((s) => (
            <li key={s.id} className="flex items-center gap-3 py-3">
              <Avatar name={s.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900">{s.name}</p>
                <p className="text-xs text-slate-500">
                  <span className="font-mono">{s.regNo}</span> · {s.email}
                </p>
              </div>
              <span className="text-xs text-slate-400">{formatDate(s.registeredAt)}</span>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}

export default function ManageCourses() {
  const [search, setSearch] = useState('')
  const debouncedSearch = useDebounce(search)
  const [formCourse, setFormCourse] = useState(undefined) // undefined = closed, null = new, object = edit
  const [viewCourse, setViewCourse] = useState(null)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const { data, loading, error, reload } = useFetch(() => getCourses(debouncedSearch.trim()), [debouncedSearch])
  const courses = data || []

  async function handleDelete() {
    setDeleting(true)
    try {
      const res = await deleteCourse(toDelete.id)
      toast.success(res.message)
      setToDelete(null)
      reload({ silent: true })
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  return (
    <>
      <PageHeader
        title="Course Management"
        description="Manage the course catalogue that students register for."
        actions={
          <Button icon={Plus} onClick={() => setFormCourse(null)}>
            Add course
          </Button>
        }
      />

      <Card>
        <div className="border-b border-slate-100 p-4">
          <div className="max-w-md">
            <Input
              icon={Search}
              placeholder="Search by code, title or lecturer"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="grid place-items-center py-16">
            <Spinner className="size-7" />
          </div>
        ) : courses.length === 0 ? (
          <EmptyState icon={BookOpen} title="No courses found" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/70">
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Lecturer</th>
                  <th className="px-5 py-3">Schedule</th>
                  <th className="px-5 py-3">Credits</th>
                  <th className="w-52 px-5 py-3">Seats</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-slate-100 ${loading ? 'opacity-50' : ''}`}>
                {courses.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <span className="rounded-md bg-indigo-50 px-2 py-0.5 font-mono text-xs font-bold text-indigo-700">
                        {c.code}
                      </span>
                      <p className="mt-1 font-semibold text-slate-900">{c.title}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{c.lecturer}</td>
                    <td className="px-5 py-3.5">
                      <p className="whitespace-nowrap text-slate-700">{c.schedule}</p>
                      <p className="text-xs text-slate-500">{c.semester}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{c.credits}</td>
                    <td className="px-5 py-3.5">
                      <SeatBar enrolled={c.enrolled} capacity={c.capacity} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Registered students"
                          aria-label={`Registered students in ${c.code}`}
                          onClick={() => setViewCourse(c)}
                        >
                          <Users className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Edit"
                          aria-label={`Edit ${c.code}`}
                          onClick={() => setFormCourse(c)}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Delete"
                          aria-label={`Delete ${c.code}`}
                          className="hover:bg-rose-50! hover:text-rose-600!"
                          onClick={() => setToDelete(c)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {formCourse !== undefined && (
        <CourseFormModal
          course={formCourse}
          onClose={() => setFormCourse(undefined)}
          onSaved={() => {
            setFormCourse(undefined)
            reload({ silent: true })
          }}
        />
      )}

      {viewCourse && <RegisteredStudentsModal course={viewCourse} onClose={() => setViewCourse(null)} />}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete course?"
        message={
          toDelete &&
          `${toDelete.code} – ${toDelete.title} will be deleted. ${toDelete.enrolled} student registration(s) will also be removed.`
        }
        confirmText="Delete course"
      />
    </>
  )
}
