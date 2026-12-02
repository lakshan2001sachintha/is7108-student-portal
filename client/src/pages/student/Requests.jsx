import { useState } from 'react'
import {
  Award,
  FileBadge,
  FileText,
  IdCard,
  MessageSquareText,
  ScrollText,
  Send,
  Trash2,
} from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import { cancelRequest, createRequest, getMyRequests } from '../../api/requests'
import { DELIVERY_METHODS, REQUEST_STATUSES, REQUEST_TYPES } from '../../constants'
import { useFetch } from '../../hooks/useFetch'
import { StatusBadge } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { Card, CardHeader } from '../../components/ui/Card'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Field, Input, Select, Textarea } from '../../components/ui/FormFields'
import PageHeader from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States'
import Tabs from '../../components/ui/Tabs'
import RequestProgress from '../../components/requests/RequestProgress'
import { formatDate, formatDateTime } from '../../utils/format'

const typeIcons = {
  'Student Status Letter': FileText,
  Transcript: ScrollText,
  'Degree Certificate': Award,
  'ID Card Replacement': IdCard,
  Other: FileBadge,
}

const emptyForm = { type: '', reason: '', copies: 1, deliveryMethod: DELIVERY_METHODS[0] }

// Same rules as the server (express-validator)
function validate(form) {
  const errors = {}
  if (!form.type) errors.type = 'Please choose a request type'
  const reason = form.reason.trim()
  if (!reason) errors.reason = 'Reason is required'
  else if (reason.length < 10) errors.reason = 'Reason must be at least 10 characters'
  else if (reason.length > 500) errors.reason = 'Reason must be at most 500 characters'
  const copies = Number(form.copies)
  if (!Number.isInteger(copies) || copies < 1 || copies > 5) errors.copies = 'Copies must be between 1 and 5'
  return errors
}

function RequestForm({ onCreated }) {
  const [form, setForm] = useState(emptyForm)
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  const set = (field, value) => {
    setForm((f) => ({ ...f, [field]: value }))
    setErrors((e) => ({ ...e, [field]: '' }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    if (Object.keys(found).length) return

    setSubmitting(true)
    try {
      // POST /api/requests with a JSON body
      const res = await createRequest({ ...form, reason: form.reason.trim(), copies: Number(form.copies) })
      toast.success(res.message)
      setForm(emptyForm)
      onCreated(res.data)
    } catch (err) {
      setErrors(getFieldErrors(err))
      toast.error(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader title="New request" subtitle="Letters, transcripts and certificates" icon={Send} />
      <form onSubmit={handleSubmit} noValidate className="space-y-5 p-5">
        <Field label="Request type" required error={errors.type}>
          <div className="grid grid-cols-2 gap-2">
            {REQUEST_TYPES.map((type) => {
              const Icon = typeIcons[type]
              const active = form.type === type
              return (
                <button
                  type="button"
                  key={type}
                  onClick={() => set('type', type)}
                  className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-sm font-medium transition ${
                    active
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700 ring-1 ring-indigo-500'
                      : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:bg-slate-50'
                  } ${type === 'Other' ? 'col-span-2' : ''}`}
                >
                  <Icon className={`size-4.5 shrink-0 ${active ? 'text-indigo-600' : 'text-slate-400'}`} />
                  {type}
                </button>
              )
            })}
          </div>
        </Field>

        <div className="grid grid-cols-[6rem_1fr] gap-3">
          <Field label="Copies" required error={errors.copies}>
            <Input
              type="number"
              min={1}
              max={5}
              value={form.copies}
              onChange={(e) => set('copies', e.target.value)}
              error={errors.copies}
            />
          </Field>
          <Field label="Delivery" error={errors.deliveryMethod}>
            <Select
              options={DELIVERY_METHODS}
              value={form.deliveryMethod}
              onChange={(e) => set('deliveryMethod', e.target.value)}
            />
          </Field>
        </div>

        <Field label="Reason" required error={errors.reason} hint={`${form.reason.trim().length}/500 characters`}>
          <Textarea
            rows={4}
            placeholder="Why do you need this document?"
            value={form.reason}
            onChange={(e) => set('reason', e.target.value)}
            error={errors.reason}
          />
        </Field>

        <Button type="submit" icon={Send} loading={submitting} className="w-full">
          Submit request
        </Button>
      </form>
    </Card>
  )
}

export default function Requests() {
  const { data, loading, error, reload, setData } = useFetch(getMyRequests)
  const [filter, setFilter] = useState('All')
  const [toCancel, setToCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const requests = data || []
  const shown = filter === 'All' ? requests : requests.filter((r) => r.status === filter)

  async function handleCancel() {
    setCancelling(true)
    try {
      const res = await cancelRequest(toCancel.id) // DELETE /api/requests/:id
      setData((list) => list.filter((r) => r.id !== toCancel.id))
      toast.success(res.message)
      setToCancel(null)
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <>
      <PageHeader title="Student Requests" description="Request official documents and track their progress." />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <RequestForm onCreated={(request) => setData((list) => [request, ...(list || [])])} />
        </div>

        <div className="lg:col-span-3">
          <div className="mb-4 rounded-2xl border border-slate-200/70 bg-white p-3 shadow-sm shadow-slate-200/50">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-500">Request activity</p>
                <h2 className="mt-0.5 font-semibold text-slate-900">My requests</h2>
              </div>
              <Tabs
                value={filter}
                onChange={setFilter}
                tabs={['All', ...REQUEST_STATUSES].map((s) => ({
                  value: s,
                  label: s,
                  count: s === 'All' ? requests.length : requests.filter((r) => r.status === s).length,
                }))}
              />
            </div>

            <div className="mt-3 grid grid-cols-4 divide-x divide-slate-100 border-t border-slate-100 pt-3">
              {REQUEST_STATUSES.map((status) => (
                <div key={status} className="px-2 text-center first:pl-0 last:pr-0">
                  <p className="text-lg font-bold leading-none text-slate-800">
                    {requests.filter((request) => request.status === status).length}
                  </p>
                  <p className="mt-1 text-[11px] font-medium text-slate-500">{status}</p>
                </div>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2].map((i) => (
                <Skeleton key={i} className="h-44 rounded-2xl" />
              ))}
            </div>
          ) : error ? (
            <Card>
              <ErrorState message={error} onRetry={reload} />
            </Card>
          ) : shown.length === 0 ? (
            <Card>
              <EmptyState icon={FileText} title="No requests" message="Requests you submit will appear here." />
            </Card>
          ) : (
            <div className="space-y-4">
              {shown.map((r) => {
                const Icon = typeIcons[r.type] || FileText
                return (
                  <Card
                    key={r.id}
                    className="group p-5 transition duration-200 hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md hover:shadow-indigo-100/50 animate-fade-in"
                  >
                    <div className="flex items-start gap-4">
                      <div className="grid size-12 shrink-0 place-items-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-600 group-hover:text-white">
                        <Icon className="size-5.5" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-semibold text-slate-900">{r.type}</h3>
                          <StatusBadge status={r.status} />
                        </div>
                        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
                          <span className="rounded-md bg-slate-100 px-2 py-1 font-mono font-medium text-slate-700">{r.refNo}</span>
                          <span>{formatDate(r.createdAt)}</span>
                          <span className="text-slate-300">•</span>
                          <span>{r.copies} {r.copies > 1 ? 'copies' : 'copy'}</span>
                          <span className="text-slate-300">•</span>
                          <span>{r.deliveryMethod}</span>
                        </div>
                        <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2.5 text-sm leading-relaxed text-slate-600">{r.reason}</p>

                        <div className="mt-4">
                          <RequestProgress status={r.status} />
                        </div>

                        {r.adminNote && (
                          <div
                            className={`mt-4 flex gap-2.5 rounded-xl p-3 text-sm ${r.status === 'Rejected' ? 'bg-rose-50 text-rose-800' : 'bg-sky-50 text-sky-900'}`}
                          >
                            <MessageSquareText className="mt-0.5 size-4 shrink-0" />
                            <div>
                              <p className="font-semibold">Note from the office</p>
                              <p className="mt-0.5">{r.adminNote}</p>
                              <p className="mt-1 text-xs opacity-70">Updated {formatDateTime(r.updatedAt)}</p>
                            </div>
                          </div>
                        )}

                        {r.status === 'Pending' && (
                          <button
                            onClick={() => setToCancel(r)}
                            className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-rose-600 hover:text-rose-500"
                          >
                            <Trash2 className="size-3.5" /> Cancel request
                          </button>
                        )}
                      </div>
                    </div>
                  </Card>
                )
              })}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(toCancel)}
        onClose={() => setToCancel(null)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel this request?"
        message={toCancel && `Request ${toCancel.refNo} (${toCancel.type}) will be cancelled.`}
        confirmText="Cancel request"
      />
    </>
  )
}
