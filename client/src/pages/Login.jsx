import { useState } from 'react'
import { Navigate, useLocation, useNavigate } from 'react-router'
import {
  ArrowRight,
  BookOpen,
  Eye,
  EyeOff,
  FileText,
  GraduationCap,
  Library,
  Lock,
  Mail,
  Megaphone,
  ShieldCheck,
  TriangleAlert,
  UserRound,
} from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { homePathFor } from '../utils/routes'
import Button from '../components/ui/Button'
import { Field, Input } from '../components/ui/FormFields'

const features = [
  { icon: BookOpen, title: 'Course registration', text: 'Browse courses and register in seconds' },
  { icon: Library, title: 'Library service', text: 'Search and reserve books from the library' },
  { icon: Megaphone, title: 'Announcements', text: 'Stay up to date with university notices' },
  { icon: FileText, title: 'Document requests', text: 'Request letters, transcripts and certificates' },
]

const demoAccounts = [
  { label: 'Student', icon: UserRound, email: 'nimal@std.sab.ac.lk', password: 'student123' },
  { label: 'Admin', icon: ShieldCheck, email: 'admin@sab.ac.lk', password: 'admin123' },
]

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Login() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [serverError, setServerError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={homePathFor(user)} replace />

  const update = (field) => (e) => {
    const value = field === 'email' ? e.target.value.trimStart() : e.target.value
    setForm({ ...form, [field]: value })
    setErrors({ ...errors, [field]: '' })
    setServerError('')
  }

  function validate() {
    const next = {}
    if (!form.email.trim()) next.email = 'Email is required'
    else if (!EMAIL_PATTERN.test(form.email.trim())) next.email = 'Enter a valid email address'
    if (!form.password) next.password = 'Password is required'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!validate()) return

    setSubmitting(true)
    try {
      const loggedIn = await login(form.email.trim(), form.password)
      toast.success(`Welcome back, ${loggedIn.name.split(' ')[0]}!`)
      const from = location.state?.from
      const canGoBack = from && (loggedIn.role === 'admin') === from.startsWith('/admin')
      navigate(canGoBack ? from : homePathFor(loggedIn), { replace: true })
    } catch (err) {
      setServerError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <title>Sign in · Student Service Portal</title>
      {/* Brand panel */}
      <div className="relative hidden overflow-hidden bg-linear-to-br from-indigo-700 via-indigo-600 to-violet-700 p-12 text-white lg:flex lg:flex-col">
        <div className="absolute -left-24 -top-24 size-96 rounded-full bg-fuchsia-500/30 blur-3xl" />
        <div className="absolute -bottom-32 -right-16 size-[28rem] rounded-full bg-sky-400/25 blur-3xl" />
        <div
          className="absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              'linear-gradient(white 1px, transparent 1px), linear-gradient(90deg, white 1px, transparent 1px)',
            backgroundSize: '44px 44px',
          }}
        />

        <div className="relative flex items-center gap-3">
          <div className="grid size-11 place-items-center rounded-xl bg-white/15 ring-1 ring-white/25 backdrop-blur">
            <GraduationCap className="size-6" />
          </div>
          <div className="leading-tight">
            <p className="font-bold">Student Service Portal</p>
            <p className="text-sm text-indigo-200">Sabaragamuwa University of Sri Lanka</p>
          </div>
        </div>

        <div className="relative my-auto max-w-lg py-12">
          <h1 className="text-4xl font-bold leading-tight tracking-tight xl:text-5xl">
            All your university services,{' '}
            <span className="bg-linear-to-r from-amber-200 to-pink-200 bg-clip-text text-transparent">
              in one place.
            </span>
          </h1>
          <p className="mt-4 text-lg text-indigo-100">
            Register for courses, reserve library books, read announcements and request documents
            from a single website.
          </p>

          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-white/10 p-4 ring-1 ring-white/15 backdrop-blur-sm">
                <Icon className="size-5 text-amber-200" />
                <p className="mt-3 font-semibold">{title}</p>
                <p className="mt-1 text-sm text-indigo-100">{text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative flex flex-wrap gap-2 text-xs font-medium">
          {['RESTful API', 'JSON', 'SOAP', 'XML', 'WSDL', 'Service Registry'].map((tech) => (
            <span key={tech} className="rounded-full bg-white/10 px-3 py-1 ring-1 ring-white/20">
              {tech}
            </span>
          ))}
        </div>
      </div>

      {/* Form */}
      <div className="flex items-center justify-center bg-white px-6 py-12 sm:px-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="grid size-11 place-items-center rounded-xl bg-linear-to-br from-indigo-600 to-violet-600 text-white">
              <GraduationCap className="size-6" />
            </div>
            <p className="font-bold text-slate-900">Student Service Portal</p>
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900">Welcome back</h2>
          <p className="mt-2 text-slate-500">Sign in with your university email to continue.</p>

          {serverError && (
            <div className="mt-6 flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-700 animate-fade-in">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" />
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            <Field label="Email address" htmlFor="email" error={errors.email}>
              <Input
                id="email"
                type="email"
                icon={Mail}
                placeholder="you@std.sab.ac.lk"
                autoComplete="email"
                value={form.email}
                onChange={update('email')}
                error={errors.email}
              />
            </Field>

            <Field label="Password" htmlFor="password" error={errors.password}>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  icon={Lock}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={update('password')}
                  error={errors.password}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
            </Field>

            <Button type="submit" size="lg" className="w-full" loading={submitting}>
              Sign in
              {!submitting && <ArrowRight className="size-4" />}
            </Button>
          </form>

          <div className="mt-8">
            <div className="flex items-center gap-3 text-xs font-medium uppercase tracking-wider text-slate-400">
              <span className="h-px flex-1 bg-slate-200" />
              Demo accounts
              <span className="h-px flex-1 bg-slate-200" />
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              {demoAccounts.map(({ label, icon: Icon, email, password }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => {
                    setForm({ email, password })
                    setErrors({})
                    setServerError('')
                  }}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition hover:border-indigo-300 hover:bg-indigo-50/50"
                >
                  <div className="grid size-9 place-items-center rounded-lg bg-slate-100 text-slate-600">
                    <Icon className="size-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">{label}</p>
                    <p className="truncate text-xs text-slate-500">{email}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
