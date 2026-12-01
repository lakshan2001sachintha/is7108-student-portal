import { LoaderCircle, Inbox, TriangleAlert, RefreshCw } from 'lucide-react'
import Button from './Button'

export function Spinner({ className = 'size-5' }) {
  return <LoaderCircle className={`animate-spin text-indigo-600 ${className}`} />
}

export function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-sm text-slate-500">
      <Spinner className="size-7" />
      {label}
    </div>
  )
}

export function FullScreenLoader() {
  return (
    <div className="grid min-h-screen place-items-center bg-slate-50">
      <Spinner className="size-8" />
    </div>
  )
}

export function EmptyState({ icon: Icon = Inbox, title, message, action, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-12 text-center ${className}`}>
      <div className="grid size-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
        <Icon className="size-6" />
      </div>
      <h3 className="mt-4 font-semibold text-slate-900">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry, className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center px-6 py-12 text-center ${className}`}>
      <div className="grid size-14 place-items-center rounded-2xl bg-rose-50 text-rose-500">
        <TriangleAlert className="size-6" />
      </div>
      <h3 className="mt-4 font-semibold text-slate-900">Something went wrong</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-500">{message}</p>
      {onRetry && (
        <Button variant="secondary" icon={RefreshCw} className="mt-5" onClick={() => onRetry()}>
          Try again
        </Button>
      )}
    </div>
  )
}

export function Skeleton({ className = '' }) {
  return <div className={`animate-pulse rounded-lg bg-slate-200/70 ${className}`} />
}
