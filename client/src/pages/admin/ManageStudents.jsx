import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Pencil, Search, Trash2, UserPlus, Users } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '../../api/client'
import { deleteStudent, getStudents } from '../../api/students'
import { FACULTIES } from '../../constants'
import { useDebounce } from '../../hooks/useDebounce'
import { useFetch } from '../../hooks/useFetch'
import Avatar from '../../components/ui/Avatar'
import { StatusBadge } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Input, Select } from '../../components/ui/FormFields'
import PageHeader from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, Spinner } from '../../components/ui/States'
import StudentFormModal from '../../components/students/StudentFormModal'

export default function ManageStudents() {
  const location = useLocation()
  const navigate = useNavigate()

  const [search, setSearch] = useState('')
  const [faculty, setFaculty] = useState('')
  const [year, setYear] = useState('')
  const debouncedSearch = useDebounce(search)

  // Opened from the dashboard "Add student" button
  const [modal, setModal] = useState(() => (location.state?.openCreate ? { student: null } : null))
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (location.state?.openCreate) navigate(location.pathname, { replace: true, state: null })
  }, [location, navigate])

  // GET /api/students?search=&faculty=&year=
  const { data, loading, error, reload } = useFetch(
    () => {
      const params = {}
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim()
      if (faculty) params.faculty = faculty
      if (year) params.year = year
      return getStudents(params)
    },
    [debouncedSearch, faculty, year],
  )
  const students = data || []

  async function handleDelete() {
    setDeleting(true)
    try {
      const res = await deleteStudent(toDelete.id) // DELETE /api/students/:id
      toast.success(res.message)
      setToDelete(null)
      reload({ silent: true })
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const filtered = Boolean(debouncedSearch || faculty || year)

  return (
    <>
      <PageHeader
        title="Student Management"
        description="Add, view, edit and delete student records."
        actions={
          <Button icon={UserPlus} onClick={() => setModal({ student: null })}>
            Add student
          </Button>
        }
      />

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 md:flex-row md:items-center">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search by name, registration number or email"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Select
            className="md:w-56"
            placeholder="All faculties"
            options={FACULTIES}
            value={faculty}
            onChange={(e) => setFaculty(e.target.value)}
          />
          <Select
            className="md:w-36"
            placeholder="All years"
            options={[1, 2, 3, 4].map((y) => ({ value: String(y), label: `Year ${y}` }))}
            value={year}
            onChange={(e) => setYear(e.target.value)}
          />
        </div>

        {error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : loading && !data ? (
          <div className="grid place-items-center py-16">
            <Spinner className="size-7" />
          </div>
        ) : students.length === 0 ? (
          <EmptyState
            icon={Users}
            title={filtered ? 'No matching students' : 'No students yet'}
            message={filtered ? 'Try changing the search or filters.' : 'Add the first student record.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/70">
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Reg. No.</th>
                  <th className="px-5 py-3">Faculty / Degree</th>
                  <th className="px-5 py-3">Year</th>
                  <th className="px-5 py-3">Courses</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className={`divide-y divide-slate-100 transition-opacity ${loading ? 'opacity-50' : ''}`}>
                {students.map((s) => (
                  <tr key={s.id} className="group hover:bg-slate-50/60">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={s.name} size="sm" />
                        <div className="min-w-0">
                          <p className="font-semibold text-slate-900">{s.name}</p>
                          <p className="text-xs text-slate-500">{s.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-medium text-slate-700">{s.regNo}</td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-700">{s.faculty}</p>
                      <p className="max-w-56 truncate text-xs text-slate-500">{s.degree}</p>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">Year {s.year}</td>
                    <td className="px-5 py-3.5 text-slate-600">{s.courseCount}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={s.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Edit"
                          aria-label={`Edit ${s.name}`}
                          onClick={() => setModal({ student: s })}
                        >
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          title="Delete"
                          aria-label={`Delete ${s.name}`}
                          className="hover:bg-rose-50! hover:text-rose-600!"
                          onClick={() => setToDelete(s)}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
              Showing {students.length} student{students.length !== 1 && 's'}
            </p>
          </div>
        )}
      </Card>

      {modal && (
        <StudentFormModal
          open
          student={modal.student}
          onClose={() => setModal(null)}
          onSaved={() => {
            setModal(null)
            reload({ silent: true })
          }}
        />
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete student?"
        message={
          toDelete &&
          `${toDelete.name} (${toDelete.regNo}) will be permanently deleted together with their login account, course registrations and requests.`
        }
        confirmText="Delete student"
      />
    </>
  )
}
