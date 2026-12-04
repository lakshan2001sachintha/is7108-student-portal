import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { Menu, Network } from 'lucide-react'
import { getHealth } from '../../api/services'
import { useAuth } from '../../context/AuthContext'
import Avatar from '../ui/Avatar'

// Shows whether the REST API and the Library SOAP service are reachable
function ServiceStatus() {
  const [services, setServices] = useState(null)

  useEffect(() => {
    let active = true
    const check = () =>
      getHealth()
        .then((data) => active && setServices(data.services))
        .catch(() => active && setServices({ portal: 'down', library: 'down' }))
    check()
    const timer = setInterval(check, 30000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [])

  if (!services) return null
  const allUp = services.portal === 'up' && services.library === 'up'

  return (
    <Link
      to="/services"
      className="hidden items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-indigo-200 hover:text-indigo-700 sm:flex"
      title={`REST API: ${services.portal} · Library SOAP: ${services.library}`}
    >
      <span className="relative flex size-2">
        <span
          className={`absolute inline-flex size-full animate-ping rounded-full opacity-60 ${allUp ? 'bg-emerald-400' : 'bg-rose-400'}`}
        />
        <span className={`relative inline-flex size-2 rounded-full ${allUp ? 'bg-emerald-500' : 'bg-rose-500'}`} />
      </span>
      <Network className="size-3.5" />
      {allUp ? 'All services online' : services.library === 'down' ? 'Library service offline' : 'API offline'}
    </Link>
  )
}

export default function Topbar({ onMenu }) {
  const { user } = useAuth()
  const [today] = useState(() =>
    new Date().toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  )

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-slate-200/70 bg-white/80 px-4 backdrop-blur-lg sm:px-6 lg:px-8">
      <button onClick={onMenu} aria-label="Open menu" className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden">
        <Menu className="size-5" />
      </button>

      <p className="hidden text-sm text-slate-500 md:block">{today}</p>

      <div className="ml-auto flex items-center gap-3">
        <ServiceStatus />
        <div className="flex items-center gap-2.5 border-l border-slate-200 pl-3">
          <div className="hidden text-right leading-tight sm:block">
            <p className="text-sm font-semibold text-slate-900">{user?.name}</p>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
          <Avatar name={user?.name} size="sm" />
        </div>
      </div>
    </header>
  )
}
