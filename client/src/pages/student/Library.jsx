import { useCallback, useEffect, useState } from 'react'
import {
  ArrowRight,
  BookMarked,
  BookOpen,
  Code,
  Library as LibraryIcon,
  MapPin,
  Search,
  Server,
  Trash2,
  WifiOff,
} from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '../../api/client'
import {
  DEFAULT_WSDL_URL,
  cancelReservation,
  getMyReservations,
  reserveBook,
  searchBooks,
} from '../../api/library'
import { BOOK_CATEGORIES } from '../../constants'
import Badge, { StatusBadge } from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import { Card, CardHeader } from '../../components/ui/Card'
import ConfirmDialog from '../../components/ui/ConfirmDialog'
import { Input, Select } from '../../components/ui/FormFields'
import PageHeader from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States'
import SoapDebugPanel from '../../components/library/SoapDebugPanel'
import { formatDate } from '../../utils/format'

const coverColors = {
  Programming: 'from-sky-500 to-indigo-600',
  'Web Services': 'from-indigo-500 to-violet-600',
  'Web Development': 'from-cyan-500 to-sky-600',
  'Software Engineering': 'from-violet-500 to-fuchsia-600',
  Databases: 'from-emerald-500 to-teal-600',
  Networking: 'from-amber-500 to-orange-600',
  Algorithms: 'from-rose-500 to-pink-600',
  Security: 'from-slate-600 to-slate-800',
  Management: 'from-lime-500 to-emerald-600',
}

function BookCard({ book, reservedByMe, busy, onReserve }) {
  return (
    <Card className="flex gap-4 p-4 transition hover:shadow-md">
      <div
        className={`relative flex w-20 shrink-0 flex-col items-center justify-center rounded-xl bg-linear-to-br text-white shadow-md ${coverColors[book.category] || 'from-slate-500 to-slate-700'}`}
      >
        <BookOpen className="size-6 opacity-90" />
        <span className="mt-2 font-mono text-[10px] font-semibold opacity-80">{book.bookId}</span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="slate">{book.category}</Badge>
          {book.available ? (
            <Badge tone="emerald" dot>
              {book.availableCopies} of {book.totalCopies} available
            </Badge>
          ) : (
            <Badge tone="rose" dot>
              Not available
            </Badge>
          )}
        </div>
        <h3 className="mt-2 line-clamp-2 font-semibold leading-snug text-slate-900">{book.title}</h3>
        <p className="mt-0.5 truncate text-sm text-slate-500">{book.author}</p>
        <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400">
          <span>
            {book.publisher} · {book.year}
          </span>
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3" /> Shelf {book.shelf}
          </span>
        </p>

        <div className="mt-3 flex flex-1 items-end">
          {reservedByMe ? (
            <Button size="sm" variant="soft" disabled icon={BookMarked}>
              Reserved by you
            </Button>
          ) : (
            <Button size="sm" loading={busy} disabled={!book.available} onClick={() => onReserve(book)}>
              {book.available ? 'Reserve book' : 'Unavailable'}
            </Button>
          )}
        </div>
      </div>
    </Card>
  )
}

let exchangeId = 0

export default function Library() {
  const [keyword, setKeyword] = useState('')
  const [category, setCategory] = useState('')
  const [keywordError, setKeywordError] = useState('')

  const [books, setBooks] = useState([])
  const [searching, setSearching] = useState(true)
  const [searchError, setSearchError] = useState('')
  const [serviceDown, setServiceDown] = useState(false)

  const [reservations, setReservations] = useState([])
  const [loadingReservations, setLoadingReservations] = useState(true)

  const [busyBookId, setBusyBookId] = useState(null)
  const [toCancel, setToCancel] = useState(null)
  const [cancelling, setCancelling] = useState(false)

  const [exchanges, setExchanges] = useState([])
  const [selectedId, setSelectedId] = useState(null)

  // Save the SOAP messages of every call so they can be shown in the developer view
  const record = useCallback((method, url, status, body) => {
    if (!body?.soap) return
    const { soap, ...json } = body
    const entry = {
      id: ++exchangeId,
      time: new Date().toLocaleTimeString('en-GB'),
      rest: { method, url, status },
      soap,
      json,
    }
    setExchanges((list) => [entry, ...list].slice(0, 8))
    setSelectedId(entry.id)
  }, [])

  // Calls the REST gateway. (`searching` is set to true by the caller.)
  const runSearch = useCallback(
    async (params) => {
      const query = new URLSearchParams(params).toString()
      const url = `/api/library/books${query ? `?${query}` : ''}`
      try {
        const body = await searchBooks(params) // GET /api/library/books -> SOAP SearchBooks
        setBooks(body.data.books)
        setSearchError('')
        setServiceDown(false)
        record('GET', url, 200, body)
      } catch (err) {
        setSearchError(getErrorMessage(err))
        // 502 without SOAP messages = the gateway could not reach the Library SOAP service at all
        setServiceDown(err.response?.status === 502 && !err.response.data?.soap)
        record('GET', url, err.response?.status, err.response?.data)
      } finally {
        setSearching(false)
      }
    },
    [record],
  )

  const loadReservations = useCallback(async () => {
    try {
      const body = await getMyReservations() // -> SOAP GetReservations
      setReservations(body.data)
      record('GET', '/api/library/reservations/my', 200, body)
    } catch (err) {
      record('GET', '/api/library/reservations/my', err.response?.status, err.response?.data)
    } finally {
      setLoadingReservations(false)
    }
  }, [record])

  // Initial load: all books + my reservations (state is only updated after the responses arrive)
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    runSearch({})
    loadReservations()
  }, [runSearch, loadReservations])

  function startSearch(params = {}) {
    setSearching(true)
    setSearchError('')
    runSearch(params)
  }

  function handleSearch(e) {
    e.preventDefault()
    const term = keyword.trim()
    if (term && term.length < 2) {
      setKeywordError('Enter at least 2 characters')
      return
    }
    setKeywordError('')
    const params = {}
    if (term) params.keyword = term
    if (category) params.category = category
    startSearch(params)
  }

  async function handleReserve(book) {
    setBusyBookId(book.bookId)
    try {
      const body = await reserveBook(book.bookId) // POST /api/library/reservations -> SOAP ReserveBook
      record('POST', '/api/library/reservations', 201, body)
      toast.success(body.message)
      setReservations((list) => [body.data, ...list])
      setBooks((list) =>
        list.map((b) =>
          b.bookId === book.bookId
            ? { ...b, availableCopies: b.availableCopies - 1, available: b.availableCopies - 1 > 0 }
            : b,
        ),
      )
    } catch (err) {
      record('POST', '/api/library/reservations', err.response?.status, err.response?.data)
      toast.error(getErrorMessage(err), {
        description: err.response?.data?.soap ? 'Returned as a SOAP Fault – see the developer view below.' : undefined,
      })
    } finally {
      setBusyBookId(null)
    }
  }

  async function handleCancel() {
    setCancelling(true)
    const url = `/api/library/reservations/${toCancel.reservationId}`
    try {
      const body = await cancelReservation(toCancel.reservationId) // -> SOAP CancelReservation
      record('DELETE', url, 200, body)
      toast.success(body.message)
      setReservations((list) => list.map((r) => (r.reservationId === body.data.reservationId ? body.data : r)))
      setBooks((list) =>
        list.map((b) =>
          b.bookId === body.data.bookId
            ? { ...b, availableCopies: b.availableCopies + 1, available: true }
            : b,
        ),
      )
      setToCancel(null)
    } catch (err) {
      record('DELETE', url, err.response?.status, err.response?.data)
      toast.error(getErrorMessage(err))
    } finally {
      setCancelling(false)
    }
  }

  const active = reservations.filter((r) => r.status === 'Reserved')
  const reservedIds = new Set(active.map((r) => r.bookId))
  const wsdlUrl = exchanges[0]?.soap.wsdl || DEFAULT_WSDL_URL

  return (
    <>
      <PageHeader
        title="Library"
        description="Search the university library catalogue and reserve books."
        actions={
          <a href={wsdlUrl} target="_blank" rel="noreferrer">
            <Button variant="secondary" icon={Code}>
              View WSDL
            </Button>
          </a>
        }
      />

      {/* How it works */}
      <div className="mb-6 flex flex-wrap items-center gap-2 rounded-2xl border border-amber-200/70 bg-linear-to-r from-amber-50 to-orange-50 px-4 py-3 text-sm text-amber-900">
        <Server className="size-4 shrink-0" />
        <span className="font-semibold">Web service integration:</span>
        <span className="rounded-md bg-white/70 px-2 py-0.5 font-medium">React</span>
        <span className="text-xs text-amber-700">JSON</span>
        <ArrowRight className="size-3.5" />
        <span className="rounded-md bg-white/70 px-2 py-0.5 font-medium">REST gateway /api/library</span>
        <span className="text-xs text-amber-700">SOAP / XML</span>
        <ArrowRight className="size-3.5" />
        <span className="rounded-md bg-white/70 px-2 py-0.5 font-medium">Library SOAP Service :8000</span>
      </div>

      {/* Search */}
      <Card className="mb-6 p-4">
        <form onSubmit={handleSearch} noValidate className="flex flex-col gap-3 md:flex-row md:items-start">
          <div className="flex-1">
            <Input
              icon={Search}
              placeholder="Search by title, author or ISBN (e.g. web, java, Martin)"
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value)
                setKeywordError('')
              }}
              error={keywordError}
            />
            {keywordError && <p className="mt-1.5 text-xs font-medium text-rose-600">{keywordError}</p>}
          </div>
          <Select
            className="md:w-56"
            placeholder="All categories"
            options={BOOK_CATEGORIES}
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          />
          <Button type="submit" icon={Search} loading={searching} className="md:w-32">
            Search
          </Button>
        </form>
      </Card>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
        {/* Results */}
        <div className="xl:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold text-slate-900">Search results</h2>
            {!searching && !searchError && <span className="text-sm text-slate-500">{books.length} books found</span>}
          </div>

          {searching ? (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-44 rounded-2xl" />
              ))}
            </div>
          ) : searchError ? (
            <Card>
              {serviceDown ? (
                <EmptyState
                  icon={WifiOff}
                  title="Library service offline"
                  message={searchError}
                  action={
                    <Button variant="secondary" onClick={() => startSearch()}>
                      Try again
                    </Button>
                  }
                />
              ) : (
                <ErrorState message={searchError} onRetry={() => startSearch()} />
              )}
            </Card>
          ) : books.length === 0 ? (
            <Card>
              <EmptyState icon={Search} title="No books found" message="Try another keyword or category." />
            </Card>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {books.map((book) => (
                <BookCard
                  key={book.bookId}
                  book={book}
                  reservedByMe={reservedIds.has(book.bookId)}
                  busy={busyBookId === book.bookId}
                  onReserve={handleReserve}
                />
              ))}
            </div>
          )}
        </div>

        {/* My reservations */}
        <div>
          <Card className="xl:sticky xl:top-24">
            <CardHeader
              title="My reservations"
              subtitle={`${active.length} active · max 3 at a time`}
              icon={BookMarked}
            />
            {loadingReservations ? (
              <div className="space-y-3 p-4">
                {[1, 2].map((i) => (
                  <Skeleton key={i} className="h-16" />
                ))}
              </div>
            ) : reservations.length === 0 ? (
              <EmptyState icon={LibraryIcon} title="No reservations" message="Reserved books will appear here." />
            ) : (
              <ul className="scrollbar-thin max-h-[32rem] divide-y divide-slate-100 overflow-y-auto">
                {reservations.map((r) => (
                  <li key={r.reservationId} className="px-5 py-3.5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-900">{r.title}</p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          <span className="font-mono">{r.reservationId}</span> · Collect by {formatDate(r.collectBy)}
                        </p>
                      </div>
                      <StatusBadge status={r.status} />
                    </div>
                    {r.status === 'Reserved' && (
                      <button
                        onClick={() => setToCancel(r)}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-500"
                      >
                        <Trash2 className="size-3.5" /> Cancel reservation
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      <div className="mt-8">
        <SoapDebugPanel exchanges={exchanges} selectedId={selectedId} onSelect={setSelectedId} wsdlUrl={wsdlUrl} />
      </div>

      <ConfirmDialog
        open={Boolean(toCancel)}
        onClose={() => setToCancel(null)}
        onConfirm={handleCancel}
        loading={cancelling}
        title="Cancel reservation?"
        message={toCancel && `Your reservation ${toCancel.reservationId} for "${toCancel.title}" will be cancelled.`}
        confirmText="Cancel reservation"
      />
    </>
  )
}
