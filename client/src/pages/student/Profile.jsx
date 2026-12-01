import { useState } from 'react'
import {
  BookOpen,
  Building2,
  CalendarClock,
  GraduationCap,
  Hash,
  KeyRound,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react'
import { toast } from 'sonner'
import { changePassword } from '../../api/auth'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import { getStudent } from '../../api/students'
import { useAuth } from '../../context/AuthContext'
import { useFetch } from '../../hooks/useFetch'
import Avatar from '../../components/ui/Avatar'
import { StatusBadge } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { Card, CardHeader } from '../../components/ui/Card'
import { Field, Input } from '../../components/ui/FormFields'
import PageHeader from '../../components/ui/PageHeader'
import { ErrorState, PageLoader } from '../../components/ui/States'
import { formatDate } from '../../utils/format'

function Detail({ icon: Icon, label, value }) {
  return (
    <div className="flex items-start gap-3 rounded-xl bg-slate-50/70 p-4">
      <div className="grid size-9 shrink-0 place-items-center rounded-lg bg-white text-slate-500 shadow-sm">
        <Icon className="size-4" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        <p className="mt-0.5 break-words text-sm font-semibold text-slate-900">{value || '-'}</p>
      </div>
    </div>
  )
}

const emptyPasswords = { currentPassword: '', newPassword: '', confirmPassword: '' }

function ChangePasswordCard() {
  const [form, setForm] = useState(emptyPasswords)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const update = (field) => (e) => {
    setForm({ ...form, [field]: e.target.value })
    setErrors({ ...errors, [field]: '' })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const next = {}
    if (!form.currentPassword) next.currentPassword = 'Current password is required'
    if (form.newPassword.length < 6) next.newPassword = 'New password must be at least 6 characters'
    if (form.confirmPassword !== form.newPassword) next.confirmPassword = 'Passwords do not match'
    setErrors(next)
    if (Object.keys(next).length) return

    setSaving(true)
    try {
      const res = await changePassword(form.currentPassword, form.newPassword)
      toast.success(res.message)
      setForm(emptyPasswords)
    } catch (err) {
      setErrors(getFieldErrors(err))
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card className="self-start">
      <CardHeader title="Change password" subtitle="PUT /api/auth/password" icon={KeyRound} />
      <form onSubmit={handleSubmit} noValidate className="space-y-4 p-5">
        <Field label="Current password" error={errors.currentPassword}>
          <Input type="password" value={form.currentPassword} onChange={update('currentPassword')} error={errors.currentPassword} />
        </Field>
        <Field label="New password" error={errors.newPassword} hint="At least 6 characters">
          <Input type="password" value={form.newPassword} onChange={update('newPassword')} error={errors.newPassword} />
        </Field>
        <Field label="Confirm new password" error={errors.confirmPassword}>
          <Input type="password" value={form.confirmPassword} onChange={update('confirmPassword')} error={errors.confirmPassword} />
        </Field>
        <Button type="submit" loading={saving} className="w-full">
          Update password
        </Button>
      </form>
    </Card>
  )
}

export default function Profile() {
  const { user } = useAuth()
  const { data: student, loading, error, reload } = useFetch(() => getStudent(user.studentId), [user.studentId])

  if (loading) return <PageLoader />
  if (error) return <ErrorState message={error} onRetry={reload} />

  return (
    <>
      <PageHeader title="My Profile" description="Your student record from the Student Management service." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card className="overflow-hidden">
            <div className="h-28 bg-linear-to-r from-indigo-500 via-violet-500 to-fuchsia-500" />
            <div className="px-6 pb-6">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div className="flex items-start gap-4">
                  <Avatar name={student.name} size="xl" className="-mt-10 ring-4 ring-white" />
                  <div className="pt-3">
                    <h2 className="text-xl font-bold text-slate-900">{student.name}</h2>
                    <p className="font-mono text-sm text-slate-500">{student.regNo}</p>
                  </div>
                </div>
                <div className="sm:pt-4">
                  <StatusBadge status={student.status} />
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <Detail icon={Mail} label="Email" value={student.email} />
                <Detail icon={Phone} label="Phone" value={student.phone} />
                <Detail icon={Building2} label="Faculty" value={`Faculty of ${student.faculty}`} />
                <Detail icon={GraduationCap} label="Degree programme" value={student.degree} />
                <Detail icon={Hash} label="Academic year" value={`Year ${student.year}`} />
                <Detail icon={BookOpen} label="Registered courses" value={student.courseCount} />
                <Detail icon={MapPin} label="Address" value={student.address} />
                <Detail icon={CalendarClock} label="Student since" value={formatDate(student.createdAt)} />
              </div>
            </div>
          </Card>
          <p className="text-xs text-slate-500">
            To correct any of your details please contact the Student Affairs office.
          </p>
        </div>

        <ChangePasswordCard />
      </div>
    </>
  )
}
