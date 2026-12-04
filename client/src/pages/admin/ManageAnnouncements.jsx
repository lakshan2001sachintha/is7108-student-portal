import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { Megaphone, Pencil, Send, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import {
  createAnnouncement,
  deleteAnnouncement,
  getAnnouncements,
  updateAnnouncement,
} from '../../api/announcements'
import { ANNOUNCEMENT_CATEGORIES, ANNOUNCEMENT_PRIORITIES } from '../../constants'
import { useFetch } from '../../hooks/useFetch'
import Button from '../../components/ui/Button'
import { Card, CardHeader } from '../../components/ui/Card'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Field, Input, Select, Textarea } from '../../components/ui/FormFields'
import PageHeader from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States'
import AnnouncementCard from '../../components/announcements/AnnouncementCard'

const empty = { title: '', message: '', category: '', priority: 'Normal' }

// Same rules as server/src/validators/announcement.validators.js
function validate(a) {
  const e = {}
  const title = a.title.trim()
  if (!title) e.title = 'Title is required'
  else if (title.length < 5 || title.length > 100) e.title = 'Title must be 5 to 100 characters'
  const message = a.message.trim()
  if (!message) e.message = 'Message is required'
  else if (message.length < 10 || message.length > 2000) e.message = 'Message must be 10 to 2000 characters'
  if (!a.category) e.category = 'Choose a category'
  return e
}

export default function ManageAnnouncements() {
  const location = useLocation()
  const navigate = useNavigate()
  const titleRef = useRef(null)
  const { data, loading, error, reload, setData } = useFetch(() => getAnnouncements())

  const [form, setForm] = useState(empty)
  const [editing, setEditing] = useState(null)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [toDelete, setToDelete] = useState(null)
  const [deleting, setDeleting] = useState(false)

  // Opened from the dashboard "New announcement" button: focus the form once, then clear the flag
  // so a refresh or Back does not trigger it again
  const [focusOnOpen] = useState(() => Boolean(location.state?.openCreate))
  useEffect(() => {
    if (location.state?.openCreate) navigate(location.pathname, { replace: true, state: null })
  }, [location, navigate])

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((er) => ({ ...er, [field]: '' }))
  }

  function startEdit(a) {
    setEditing(a)
    setForm({ title: a.title, message: a.message, category: a.category, priority: a.priority })
    setErrors({})
    window.scrollTo({ top: 0, behavior: 'smooth' })
    titleRef.current?.focus()
  }

  function resetForm() {
    setEditing(null)
    setForm(empty)
    setErrors({})
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return

    const payload = { ...form, title: form.title.trim(), message: form.message.trim() }
    setSaving(true)
    try {
      if (editing) {
        const res = await updateAnnouncement(editing.id, payload) // PUT /api/announcements/:id
        setData((list) => list.map((a) => (a.id === res.data.id ? res.data : a)))
        toast.success(res.message)
      } else {
        const res = await createAnnouncement(payload) // POST /api/announcements
        setData((list) => [res.data, ...list])
        toast.success(res.message)
      }
      resetForm()
    } catch (err) {
      setErrors(getFieldErrors(err))
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      const res = await deleteAnnouncement(toDelete.id) // DELETE /api/announcements/:id
      setData((list) => list.filter((a) => a.id !== toDelete.id))
      if (editing?.id === toDelete.id) resetForm()
      toast.success(res.message)
      setToDelete(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setDeleting(false)
    }
  }

  const announcements = data || []

  return (
    <>
      <PageHeader title="Announcements" description="Publish notices that every student sees on their dashboard." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Card className={`lg:sticky lg:top-24 ${editing ? 'ring-2 ring-indigo-200' : ''}`}>
            <CardHeader
              title={editing ? 'Edit announcement' : 'New announcement'}
              subtitle={editing ? `Editing #${editing.id}` : 'Published immediately'}
              icon={editing ? Pencil : Megaphone}
              action={
                editing && (
                  <Button size="sm" variant="ghost" icon={X} onClick={resetForm}>
                    Cancel
                  </Button>
                )
              }
            />
            <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
              <Field label="Title" required error={errors.title}>
                <Input
                  ref={titleRef}
                  autoFocus={focusOnOpen}
                  placeholder="e.g. Exam timetable released"
                  value={form.title}
                  onChange={(e) => set('title', e.target.value)}
                  error={errors.title}
                />
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Category" required error={errors.category}>
                  <Select
                    placeholder="Select"
                    options={ANNOUNCEMENT_CATEGORIES}
                    value={form.category}
                    onChange={(e) => set('category', e.target.value)}
                    error={errors.category}
                  />
                </Field>
                <Field label="Priority">
                  <div className="grid h-10.5 grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1">
                    {ANNOUNCEMENT_PRIORITIES.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => set('priority', p)}
                        className={`rounded-lg text-sm font-medium transition ${
                          form.priority === p
                            ? p === 'High'
                              ? 'bg-rose-500 text-white shadow-sm'
                              : 'bg-white text-slate-900 shadow-sm'
                            : 'text-slate-500'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </Field>
              </div>
              <Field label="Message" required error={errors.message} hint={`${form.message.trim().length}/2000`}>
                <Textarea
                  rows={6}
                  placeholder="Write the announcement..."
                  value={form.message}
                  onChange={(e) => set('message', e.target.value)}
                  error={errors.message}
                />
              </Field>
              <Button type="submit" icon={Send} loading={saving} className="w-full">
                {editing ? 'Save changes' : 'Publish announcement'}
              </Button>
            </form>
          </Card>
        </div>

        <div className="space-y-4 lg:col-span-3">
          <h2 className="font-semibold text-slate-900">Published ({announcements.length})</h2>
          {loading ? (
            [1, 2, 3].map((i) => <Skeleton key={i} className="h-40 rounded-2xl" />)
          ) : error ? (
            <Card>
              <ErrorState message={error} onRetry={reload} />
            </Card>
          ) : announcements.length === 0 ? (
            <Card>
              <EmptyState icon={Megaphone} title="No announcements yet" />
            </Card>
          ) : (
            announcements.map((a) => (
              <AnnouncementCard
                key={a.id}
                announcement={a}
                actions={
                  <div className="flex gap-1">
                    <Button size="sm" variant="ghost" icon={Pencil} onClick={() => startEdit(a)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={Trash2}
                      className="hover:bg-rose-50! hover:text-rose-600!"
                      onClick={() => setToDelete(a)}
                    >
                      Delete
                    </Button>
                  </div>
                }
              />
            ))
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(toDelete)}
        onClose={() => setToDelete(null)}
        onConfirm={handleDelete}
        loading={deleting}
        title="Delete announcement?"
        message={toDelete && `"${toDelete.title}" will be removed for all students.`}
        confirmText="Delete"
      />
    </>
  )
}
