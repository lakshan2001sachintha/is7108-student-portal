import { useState } from 'react'
import { History, Search } from 'lucide-react'
import { getAuditLogs } from '../../api/audit'
import { useDebounce } from '../../hooks/useDebounce'
import { useFetch } from '../../hooks/useFetch'
import Badge from '../../components/ui/Badge'
import { Card } from '../../components/ui/Card'
import { Field, Input, Select } from '../../components/ui/FormFields'
import PageHeader from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, Spinner } from '../../components/ui/States'
import { formatDateTime } from '../../utils/format'

const ACTIONS = ['CREATE', 'UPDATE', 'DELETE', 'APPROVE', 'REJECT']
const RESOURCES = ['Course', 'Student', 'Request']
const actionTones = {
  CREATE: 'emerald',
  UPDATE: 'sky',
  DELETE: 'rose',
  APPROVE: 'emerald',
  REJECT: 'rose',
}

export default function AuditHistory() {
  const [search, setSearch] = useState('')
  const [action, setAction] = useState('')
  const [resource, setResource] = useState('')
  const debouncedSearch = useDebounce(search)
  const { data, loading, error, reload } = useFetch(
    () =>
      getAuditLogs({
        search: debouncedSearch || undefined,
        action: action || undefined,
        resource: resource || undefined,
      }),
    [debouncedSearch, action, resource],
  )
  const records = data || []

  return (
    <>
      <PageHeader
        title="Audit History"
        description="Review administrative changes to courses, student records, and requests."
      />

      <Card>
        <div className="grid gap-3 border-b border-slate-100 p-4 md:grid-cols-3">
          <Field label="Search activity">
            <Input
              icon={Search}
              placeholder="Search administrator or description"
              maxLength={100}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </Field>
          <Field label="Action">
            <Select
              value={action}
              placeholder="All actions"
              options={ACTIONS}
              onChange={(event) => setAction(event.target.value)}
            />
          </Field>
          <Field label="Resource">
            <Select
              value={resource}
              placeholder="All resources"
              options={RESOURCES}
              onChange={(event) => setResource(event.target.value)}
            />
          </Field>
        </div>

        {loading && !data ? (
          <div className="grid place-items-center py-16">
            <Spinner className="size-7" />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={reload} />
        ) : records.length === 0 ? (
          <EmptyState
            icon={History}
            title="No audit records found"
            message="Administrative actions will appear here after they are completed."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/70">
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-3">Date and time</th>
                  <th className="px-5 py-3">Administrator</th>
                  <th className="px-5 py-3">Action</th>
                  <th className="px-5 py-3">Affected resource</th>
                  <th className="px-5 py-3">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {records.map((record) => (
                  <tr key={record.id} className="hover:bg-slate-50/60">
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-500">
                      {formatDateTime(record.createdAt)}
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="font-medium text-slate-900">{record.adminName}</p>
                      <p className="text-xs text-slate-500">ID {record.adminId}</p>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={actionTones[record.action] || 'slate'}>{record.action}</Badge>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-slate-700">
                      {record.resource} #{record.resourceId}
                    </td>
                    <td className="min-w-64 px-5 py-3.5 text-slate-600">{record.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  )
}
