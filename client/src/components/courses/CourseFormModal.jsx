import { useState } from 'react'
import { toast } from 'sonner'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import { createCourse, updateCourse } from '../../api/courses'
import Button from '../ui/Button'
import { Field, Input, Select, Textarea } from '../ui/FormFields'
import Modal from '../ui/Modal'

const empty = {
  code: '',
  title: '',
  description: '',
  credits: '',
  lecturer: '',
  semester: '',
  schedule: '',
  capacity: '',
}

// Same rules as server/src/validators/course.validators.js
function validate(c) {
  const e = {}
  if (!/^[A-Z]{2,3} \d{4}$/.test(c.code.trim().toUpperCase())) e.code = 'Must look like IS 7108'
  if (c.title.trim().length < 3) e.title = 'Title must be at least 3 characters'
  if (c.description.length > 500) e.description = 'At most 500 characters'
  if (!c.credits) e.credits = 'Choose credits'
  if (!c.lecturer.trim()) e.lecturer = 'Lecturer is required'
  if (!c.semester.trim()) e.semester = 'Semester is required'
  if (!c.schedule.trim()) e.schedule = 'Schedule is required'
  const capacity = Number(c.capacity)
  if (!Number.isInteger(capacity) || capacity < 1 || capacity > 500) e.capacity = 'Between 1 and 500'
  return e
}

export default function CourseFormModal({ course, onClose, onSaved }) {
  const isEdit = Boolean(course)
  const [form, setForm] = useState(() =>
    course ? { ...empty, ...course, credits: String(course.credits), capacity: String(course.capacity) } : empty,
  )
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: '' }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return

    const payload = {
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      description: form.description.trim(),
      credits: Number(form.credits),
      lecturer: form.lecturer.trim(),
      semester: form.semester.trim(),
      schedule: form.schedule.trim(),
      capacity: Number(form.capacity),
    }

    setSaving(true)
    try {
      const res = isEdit ? await updateCourse(course.id, payload) : await createCourse(payload)
      toast.success(res.message)
      onSaved(res.data)
    } catch (err) {
      setErrors(getFieldErrors(err))
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={isEdit ? 'Edit course' : 'Add new course'}
      subtitle={isEdit ? `${course.code} · ${course.title}` : 'The course will be visible to all students.'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="course-form" loading={saving}>
            {isEdit ? 'Save changes' : 'Add course'}
          </Button>
        </>
      }
    >
      <form id="course-form" onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Course code" required error={errors.code}>
          <Input placeholder="IS 7108" value={form.code} onChange={set('code')} error={errors.code} className="uppercase" />
        </Field>
        <Field label="Title" required error={errors.title}>
          <Input placeholder="Web Service Technology" value={form.title} onChange={set('title')} error={errors.title} />
        </Field>
        <Field label="Description" error={errors.description} className="sm:col-span-2">
          <Textarea rows={2} value={form.description} onChange={set('description')} error={errors.description} />
        </Field>
        <Field label="Lecturer" required error={errors.lecturer}>
          <Input placeholder="Dr. A. Perera" value={form.lecturer} onChange={set('lecturer')} error={errors.lecturer} />
        </Field>
        <Field label="Credits" required error={errors.credits}>
          <Select
            placeholder="Select credits"
            options={['1', '2', '3', '4']}
            value={form.credits}
            onChange={set('credits')}
            error={errors.credits}
          />
        </Field>
        <Field label="Semester" required error={errors.semester}>
          <Input placeholder="Year 3 - Semester 1" value={form.semester} onChange={set('semester')} error={errors.semester} />
        </Field>
        <Field label="Schedule" required error={errors.schedule}>
          <Input placeholder="Mon 09:00 - 11:00" value={form.schedule} onChange={set('schedule')} error={errors.schedule} />
        </Field>
        <Field
          label="Capacity"
          required
          error={errors.capacity}
          hint={isEdit ? `${course.enrolled} students already registered` : undefined}
        >
          <Input type="number" min={1} max={500} value={form.capacity} onChange={set('capacity')} error={errors.capacity} />
        </Field>
      </form>
    </Modal>
  )
}
