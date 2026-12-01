import { useState } from 'react'
import { toast } from 'sonner'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import { createStudent, updateStudent } from '../../api/students'
import { FACULTIES, STUDENT_STATUSES } from '../../constants'
import Button from '../ui/Button'
import { Field, Input, Select, Textarea } from '../ui/FormFields'
import Modal from '../ui/Modal'

const empty = {
  regNo: '',
  name: '',
  email: '',
  phone: '',
  faculty: '',
  degree: '',
  year: '',
  status: 'Active',
  address: '',
}

// Same rules as server/src/validators/student.validators.js
function validateStudent(s) {
  const e = {}
  if (!s.regNo.trim()) e.regNo = 'Registration number is required'
  else if (!/^\d{2}[A-Z]{3}\d{4}$/.test(s.regNo.trim().toUpperCase())) e.regNo = 'Must look like 21CIS0012'
  if (!s.name.trim()) e.name = 'Name is required'
  else if (s.name.trim().length < 3) e.name = 'Name must be at least 3 characters'
  else if (!/^[A-Za-z .'-]+$/.test(s.name.trim())) e.name = "Only letters, spaces and . ' - are allowed"
  if (!s.email.trim()) e.email = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.email.trim())) e.email = 'Email is not valid'
  if (!/^0\d{9}$/.test(s.phone.trim())) e.phone = '10 digits starting with 0'
  if (!s.faculty) e.faculty = 'Choose a faculty'
  if (!s.degree.trim()) e.degree = 'Degree programme is required'
  if (!s.year) e.year = 'Choose a year'
  if (s.address.length > 200) e.address = 'At most 200 characters'
  return e
}

export default function StudentFormModal({ open, student, onClose, onSaved }) {
  const isEdit = Boolean(student)
  const [form, setForm] = useState(() =>
    student
      ? { ...empty, ...student, year: String(student.year), address: student.address || '' }
      : empty,
  )
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }))
    setErrors((er) => ({ ...er, [field]: '' }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const found = validateStudent(form)
    setErrors(found)
    if (Object.keys(found).length) return

    const payload = {
      regNo: form.regNo.trim().toUpperCase(),
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      faculty: form.faculty,
      degree: form.degree.trim(),
      year: Number(form.year),
      address: form.address.trim(),
      status: form.status,
    }

    setSaving(true)
    try {
      // POST /api/students (create) or PUT /api/students/:id (update)
      const res = isEdit ? await updateStudent(student.id, payload) : await createStudent(payload)
      toast.success(res.message)
      onSaved(res.data, isEdit)
    } catch (err) {
      setErrors(getFieldErrors(err))
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isEdit ? 'Edit student' : 'Add new student'}
      subtitle={isEdit ? `${student.regNo} · ${student.name}` : 'A login account is created automatically (password = registration number).'}
      footer={
        <>
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form="student-form" loading={saving}>
            {isEdit ? 'Save changes' : 'Add student'}
          </Button>
        </>
      }
    >
      <form id="student-form" onSubmit={handleSubmit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Registration number" required error={errors.regNo}>
          <Input placeholder="21CIS0012" value={form.regNo} onChange={set('regNo')} error={errors.regNo} className="uppercase" />
        </Field>
        <Field label="Full name" required error={errors.name}>
          <Input placeholder="Nimal Perera" value={form.name} onChange={set('name')} error={errors.name} />
        </Field>
        <Field label="Email" required error={errors.email}>
          <Input type="email" placeholder="name@std.sab.ac.lk" value={form.email} onChange={set('email')} error={errors.email} />
        </Field>
        <Field label="Phone" required error={errors.phone}>
          <Input placeholder="0771234567" value={form.phone} onChange={set('phone')} error={errors.phone} />
        </Field>
        <Field label="Faculty" required error={errors.faculty}>
          <Select placeholder="Select faculty" options={FACULTIES} value={form.faculty} onChange={set('faculty')} error={errors.faculty} />
        </Field>
        <Field label="Degree programme" required error={errors.degree}>
          <Input placeholder="BSc (Hons) in Information Systems" value={form.degree} onChange={set('degree')} error={errors.degree} />
        </Field>
        <Field label="Academic year" required error={errors.year}>
          <Select
            placeholder="Select year"
            options={[1, 2, 3, 4].map((y) => ({ value: String(y), label: `Year ${y}` }))}
            value={form.year}
            onChange={set('year')}
            error={errors.year}
          />
        </Field>
        <Field label="Status" error={errors.status}>
          <Select options={STUDENT_STATUSES} value={form.status} onChange={set('status')} />
        </Field>
        <Field label="Address" error={errors.address} className="sm:col-span-2">
          <Textarea rows={2} placeholder="Home address" value={form.address} onChange={set('address')} error={errors.address} />
        </Field>
      </form>
    </Modal>
  )
}
