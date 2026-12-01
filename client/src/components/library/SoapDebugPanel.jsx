import { useState } from 'react'
import { ArrowRight, Braces, CircleCheck, CircleX, Clock, Code, ExternalLink, Terminal } from 'lucide-react'
import { Card } from '../ui/Card'
import Tabs from '../ui/Tabs'
import CodeBlock from './CodeBlock'

// Shows the real SOAP messages exchanged between the REST gateway and the Library SOAP service.
// exchanges = [{ id, rest: { method, url, status }, soap: {...}, json }]
export default function SoapDebugPanel({ exchanges, selectedId, onSelect, wsdlUrl }) {
  const [tab, setTab] = useState('request')
  const current = exchanges.find((e) => e.id === selectedId) || exchanges[0]

  return (
    <Card className="overflow-hidden">
      <div className="flex flex-col gap-3 border-b border-slate-800 bg-slate-900 px-5 py-4 text-white sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="grid size-9 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
            <Terminal className="size-4.5" />
          </div>
          <div>
            <h3 className="font-semibold">SOAP Developer View</h3>
            <p className="text-xs text-slate-400">Live XML messages between the portal server and the Library web service</p>
          </div>
        </div>
        <a
          href={wsdlUrl}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 self-start rounded-lg bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/20 sm:self-auto"
        >
          <Code className="size-3.5" /> Open WSDL <ExternalLink className="size-3" />
        </a>
      </div>

      {!current ? (
        <p className="p-6 text-sm text-slate-500">Search for a book to see the SOAP messages.</p>
      ) : (
        <div className="space-y-4 p-5">
          {/* Call history */}
          <div className="flex flex-wrap gap-2">
            {exchanges.map((e) => (
              <button
                key={e.id}
                onClick={() => onSelect(e.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 transition ${
                  e.id === current.id
                    ? e.soap.fault
                      ? 'bg-rose-50 text-rose-700 ring-rose-300'
                      : 'bg-indigo-50 text-indigo-700 ring-indigo-300'
                    : 'bg-white text-slate-500 ring-slate-200 hover:text-slate-800'
                }`}
              >
                {e.soap.fault ? <CircleX className="size-3.5" /> : <CircleCheck className="size-3.5" />}
                {e.soap.operation}
                <span className="font-normal opacity-60">{e.time}</span>
              </button>
            ))}
          </div>

          {/* Flow: React -> REST -> SOAP */}
          <div className="grid gap-3 rounded-xl bg-slate-50 p-4 text-xs sm:grid-cols-[1fr_auto_1fr]">
            <div>
              <p className="font-semibold uppercase tracking-wider text-slate-400">1 · React → REST gateway (JSON)</p>
              <p className="mt-1.5 font-mono text-slate-700">
                <span className="font-bold text-indigo-600">{current.rest.method}</span> {current.rest.url}
              </p>
              <p className="mt-1 text-slate-500">
                HTTP status{' '}
                <span className={`font-semibold ${current.rest.status < 400 ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {current.rest.status}
                </span>
              </p>
            </div>
            <ArrowRight className="hidden size-5 self-center text-slate-300 sm:block" />
            <div>
              <p className="font-semibold uppercase tracking-wider text-slate-400">2 · REST gateway → SOAP service (XML)</p>
              <p className="mt-1.5 font-mono text-slate-700">
                <span className="font-bold text-amber-600">POST</span> {current.soap.endpoint}
              </p>
              <p className="mt-1 break-all text-slate-500">
                SOAPAction <span className="font-mono text-slate-700">{current.soap.soapAction}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <Tabs
              value={tab}
              onChange={setTab}
              tabs={[
                { value: 'request', label: 'SOAP Request' },
                { value: 'response', label: current.soap.fault ? 'SOAP Fault' : 'SOAP Response' },
                { value: 'json', label: 'JSON to React' },
              ]}
            />
            <div className="flex items-center gap-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" /> {current.soap.durationMs} ms
              </span>
              <span className="inline-flex items-center gap-1">
                <Braces className="size-3.5" /> {tab === 'json' ? 'application/json' : 'text/xml'}
              </span>
            </div>
          </div>

          {tab === 'request' && <CodeBlock code={current.soap.request} />}
          {tab === 'response' && <CodeBlock code={current.soap.response} />}
          {tab === 'json' && <CodeBlock code={current.json} language="json" />}
        </div>
      )}
    </Card>
  )
}
