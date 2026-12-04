import { useState } from 'react'
import { Braces, Code, ExternalLink, Network, Server } from 'lucide-react'
import { getServices } from '../api/services'
import { useFetch } from '../hooks/useFetch'
import Badge from '../components/ui/Badge'
import Button from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import PageHeader from '../components/ui/PageHeader'
import { ErrorState, Skeleton } from '../components/ui/States'
import Tabs from '../components/ui/Tabs'
import CodeBlock from '../components/library/CodeBlock'

const methodColors = {
  GET: 'bg-emerald-50 text-emerald-700 ring-emerald-600/20',
  POST: 'bg-sky-50 text-sky-700 ring-sky-600/20',
  PUT: 'bg-amber-50 text-amber-800 ring-amber-600/20',
  DELETE: 'bg-rose-50 text-rose-700 ring-rose-600/20',
}

function ServiceCard({ service: s }) {
  const isSoap = s.type === 'SOAP'
  return (
    <Card className={`overflow-hidden ${isSoap ? 'ring-1 ring-amber-200' : ''}`}>
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex gap-4">
          <div
            className={`grid size-11 shrink-0 place-items-center rounded-xl ${isSoap ? 'bg-amber-50 text-amber-600' : 'bg-indigo-50 text-indigo-600'}`}
          >
            {isSoap ? <Server className="size-5" /> : <Network className="size-5" />}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-semibold text-slate-900">{s.name}</h3>
              <Badge tone={isSoap ? 'amber' : 'indigo'}>{s.type}</Badge>
              <Badge tone="slate">{s.format}</Badge>
            </div>
            <p className="mt-1 text-sm text-slate-500">{s.description}</p>
            <p className="mt-2 font-mono text-xs text-slate-600">{s.baseUrl}</p>
          </div>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 self-start rounded-full px-2.5 py-1 text-xs font-semibold ${s.status === 'up' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}`}
        >
          <span className={`size-1.5 rounded-full ${s.status === 'up' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
          {s.status === 'up' ? 'Online' : 'Offline'}
        </span>
      </div>

      {isSoap ? (
        <div className="space-y-4 p-5">
          <div className="flex flex-wrap gap-2">
            <a href={s.wsdl} target="_blank" rel="noreferrer">
              <Button size="sm" variant="secondary" icon={Code}>
                WSDL <ExternalLink className="size-3" />
              </Button>
            </a>
            <span className="inline-flex items-center rounded-lg bg-slate-50 px-3 text-xs text-slate-600">
              REST gateway: <span className="ml-1 font-mono font-medium">{s.gateway}</span>
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <th className="pb-2 pr-4">Operation</th>
                  <th className="pb-2 pr-4">Input</th>
                  <th className="pb-2 pr-4">Output</th>
                  <th className="pb-2">Description</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {s.operations.map((op) => (
                  <tr key={op.name}>
                    <td className="py-2.5 pr-4 font-mono text-xs font-semibold text-amber-700">{op.name}</td>
                    <td className="py-2.5 pr-4 font-mono text-xs text-slate-600">{op.input}</td>
                    <td className="py-2.5 pr-4 text-slate-600">{op.output}</td>
                    <td className="py-2.5 text-slate-500">{op.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <ul className="divide-y divide-slate-100">
          {s.endpoints.map((ep) => (
            <li key={ep.method + ep.path} className="flex flex-wrap items-center gap-3 px-5 py-2.5 text-sm">
              <span
                className={`w-16 rounded-md py-0.5 text-center font-mono text-[11px] font-bold ring-1 ring-inset ${methodColors[ep.method]}`}
              >
                {ep.method}
              </span>
              <span className="min-w-56 font-mono text-xs text-slate-800">{ep.path}</span>
              <span className="flex-1 text-slate-500">{ep.description}</span>
              <span className="text-xs font-medium text-slate-400">{ep.access}</span>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}

export default function ServiceRegistry() {
  const { data, loading, error, reload } = useFetch(getServices)
  const [type, setType] = useState('All')
  const [showJson, setShowJson] = useState(false)

  const services = data || []
  const shown = type === 'All' ? services : services.filter((s) => s.type === type)

  return (
    <>
      <PageHeader
        title="Service Registry"
        description="Service discovery – every web service in the system, loaded live from GET /api/services."
        actions={
         <Button
           variant="secondary"
            icon={Braces}
            onClick={() => setShowJson(!showJson)}
            aria-label={showJson ? 'Hide raw JSON' : 'View raw JSON'}
              >
            {showJson ? 'Hide' : 'View'} raw JSON
          </Button>
        }
      />

      {showJson && data && (
        <div className="mb-6 animate-fade-in">
          <CodeBlock code={{ success: true, data }} language="json" />
        </div>
      )}

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Tabs
          value={type}
          onChange={setType}
          tabs={['All', 'REST', 'SOAP'].map((t) => ({
            value: t,
            label: t,
            count: t === 'All' ? services.length : services.filter((s) => s.type === t).length,
          }))}
        />
        <p className="text-sm text-slate-500">
          {services.reduce((sum, s) => sum + (s.endpoints?.length || s.operations?.length || 0), 0)} endpoints and
          operations
        </p>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-48 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : (
        <div className="space-y-5">
        {shown.length > 0 ? (
           shown.map((s) => <ServiceCard key={s.id} service={s} />)
         ) : (
         <p className="text-sm text-slate-500">No services found.</p>
            )}
        </div>
      )}
    </>
  )
}
