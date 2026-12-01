import { useState } from 'react'
import { CircleCheck, CircleX, Eye, Inbox, PackageCheck, Search } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import { getRequests, updateRequestStatus } from '../../api/requests'
import { REQUEST_STATUSES } from '../../constants'
import { useFetch } from '../../hooks/useFetch'
import Avatar from '../../components/ui/Avatar'
import { StatusBadge } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { Card } from '../../components/ui/Card'
import { Field, Input, Textarea } from '../../components/ui/FormFields'
import Modal from '../../components/ui/Modal'
import PageHeader from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, Spinner } from '../../components/ui/States'
import Tabs from '../../components/ui/Tabs'
import RequestProgress from '../../components/requests/RequestProgress'
import { formatDate, formatDateTime } from '../../utils/format'

// Same status rules as the server
const NEXT_STATUSES = {
  Pending: ['Approved', 'Rejected'],
  Approved: ['Completed', 'Rejected'],
  Rejected: [],
  Completed: [],
}

const actionStyle = {
  Approved: { label: 'Approve', icon: CircleCheck, variant: 'primary' },
  Completed: { label: 'Mark completed', icon: PackageCheck, variant: 'success' },
  Rejected: { label: 'Reject', icon: CircleX, variant: 'danger' },
}

function ReviewModal({ request, onClose, onUpdated }) {
  const [note, setNote] = useState(request.adminNote || '')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(null)
  const next = NEXT_STATUSES[request.status]

  async function changeStatus(status) {
    if (status === 'Rejected' && !note.trim()) {
      setError('Please give a reason when rejecting a request')
      return
    }
    setSaving(status)
    try {
      // PUT /api/requests/:id/status  { status, adminNote }
      const res = await updateRequestStatus(request.id, status, note.trim())
      toast.success(res.message)
      onUpdated(res.data)
    } catch (err) {
      setError(getFieldErrors(err).adminNote || '')
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(null)
    }
  }

  const s = request.student
  return (
    <Modal
      open
      onClose={onClose}
      size="lg"
      title={`${request.type}`}
      subtitle={`${request.refNo} · submitted ${formatDateTime(request.createdAt)}`}
      footer={
        next.length === 0 ? (
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        ) : (
          next.map((status) => {
            const { label, icon, variant } = actionStyle[status]
            return (
              <Button
                key={status}
                variant={variant}
                icon={icon}
                loading={saving === status}
                disabled={Boolean(saving)}
                onClick={() => changeStatus(status)}
              >
                {label}
              </Button>
            )
          })
        )
      }
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
          <Avatar name={s?.name || '?'} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-slate-900">{s?.name || 'Deleted student'}</p>
            <p className="text-sm text-slate-500">
              <span className="font-mono">{s?.regNo}</span> · Faculty of {s?.faculty} · {s?.email}
            </p>
          </div>
          <StatusBadge status={request.status} />
        </div>

        <dl className="grid gap-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-medium text-slate-500">Copies</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">{request.copies}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Delivery</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">{request.deliveryMethod}</dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Last updated</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">{formatDate(request.updatedAt)}</dd>
          </div>
          <div className="sm:col-span-3">
            <dt className="text-xs font-medium text-slate-500">Reason</dt>
            <dd className="mt-1 rounded-xl border border-slate-200 p-3 text-slate-700">{request.reason}</dd>
          </div>
        </dl>

        <RequestProgress status={request.status} />

        {next.length > 0 ? (
          <Field
            label="Note to student"
            error={error}
            hint="Required when rejecting. Shown to the student on their Requests page."
          >
            <Textarea
              rows={3}
              placeholder="e.g. Ready to collect from the Academic Affairs office"
              value={note}
              onChange={(e) => {
                setNote(e.target.value)
                setError('')
              }}
              error={error}
            />
          </Field>
        ) : (
          request.adminNote && (
            <div className="rounded-xl bg-sky-50 p-3 text-sm text-sky-900">
              <p className="font-semibold">Note to student</p>
              <p className="mt-0.5">{request.adminNote}</p>
            </div>
          )
        )}
      </div>
    </Modal>
  )
}

export default function ManageRequests() {
  const { data, loading, error, reload, setData } = useFetch(() => getRequests())
  const [status, setStatus] = useState('Pending')
  const [search, setSearch] = useState('')
  const [reviewing, setReviewing] = useState(null)

  const requests = data || []
  const term = search.trim().toLowerCase()
  const shown = requests
    .filter((r) => status === 'All' || r.status === status)
    .filter(
      (r) =>
        !term ||
        r.refNo.toLowerCase().includes(term) ||
        r.type.toLowerCase().includes(term) ||
        r.student?.name.toLowerCase().includes(term) ||
        r.student?.regNo.toLowerCase().includes(term),
    )

  return (
    <>
      <PageHeader title="Student Requests" description="Review and process document requests from students." />

      <Card>
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            value={status}
            onChange={setStatus}
            tabs={['Pending', 'Approved', 'Completed', 'Rejected', 'All'].map((s) => ({
              value: s,
              label: s,
              count: s === 'All' ? requests.length : requests.filter((r) => r.status === s).length,
            }))}
          />
          <div className="w-full lg:w-80">
            <Input
              icon={Search}
              placeholder="Search by student, reg. no. or reference"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {loading ? (
          <div className="grid place-items-center py-16">
            <Spinner className="size-7" />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : shown.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={status === 'Pending' && !term ? 'All caught up!' : 'No requests found'}
            message={status === 'Pending' && !term ? 'There are no pending requests to review.' : undefined}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/70">
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Reference</th>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Request</th>
                  <th className="px-5 py-3">Submitted</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {shown.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-5 py-3.5 font-mono text-xs font-medium text-slate-700">{r.refNo}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <Avatar name={r.student?.name || '?'} size="sm" />
                        <div>
                          <p className="font-semibold text-slate-900">{r.student?.name || 'Deleted student'}</p>
                          <p className="font-mono text-xs text-slate-500">{r.student?.regNo}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-700">{r.type}</p>
                      <p className="text-xs text-slate-500">
                        {r.copies} {r.copies > 1 ? 'copies' : 'copy'} · {r.deliveryMethod}
                      </p>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">{formatDate(r.createdAt)}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={r.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        size="sm"
                        variant={NEXT_STATUSES[r.status].length ? 'soft' : 'ghost'}
                        icon={Eye}
                        onClick={() => setReviewing(r)}
                      >
                        {NEXT_STATUSES[r.status].length ? 'Review' : 'View'}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {reviewing && (
        <ReviewModal
          request={reviewing}
          onClose={() => setReviewing(null)}
          onUpdated={(updated) => {
            setData((list) => list.map((r) => (r.id === updated.id ? updated : r)))
            setReviewing(null)
          }}
        />
      )}

      <p className="mt-4 text-xs text-slate-500">
        Status flow: {REQUEST_STATUSES[0]} → Approved → Completed. Pending or Approved requests can be Rejected.
      </p>
    </>
  )
}
