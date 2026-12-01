import { useState } from 'react'
import { Megaphone, Search } from 'lucide-react'
import { getAnnouncements } from '../../api/announcements'
import { ANNOUNCEMENT_CATEGORIES } from '../../constants'
import { useFetch } from '../../hooks/useFetch'
import { Card } from '../../components/ui/Card'
import { Input } from '../../components/ui/FormFields'
import PageHeader from '../../components/ui/PageHeader'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/States'
import AnnouncementCard from '../../components/announcements/AnnouncementCard'

export default function Announcements() {
  const { data, loading, error, reload } = useFetch(() => getAnnouncements())
  const [category, setCategory] = useState('All')
  const [search, setSearch] = useState('')

  const all = data || []
  const term = search.trim().toLowerCase()
  const shown = all
    .filter((a) => category === 'All' || a.category === category)
    .filter((a) => !term || a.title.toLowerCase().includes(term) || a.message.toLowerCase().includes(term))

  const count = (c) => (c === 'All' ? all.length : all.filter((a) => a.category === c).length)

  return (
    <>
      <PageHeader title="Announcements" description="Notices and news from the university." />

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          {['All', ...ANNOUNCEMENT_CATEGORIES].map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                category === c
                  ? 'bg-slate-900 text-white shadow-sm'
                  : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:ring-slate-300'
              }`}
            >
              {c} <span className="ml-1 opacity-60">{count(c)}</span>
            </button>
          ))}
        </div>
        <div className="w-full lg:w-72">
          <Input icon={Search} placeholder="Search announcements" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 rounded-2xl" />
          ))}
        </div>
      ) : error ? (
        <Card>
          <ErrorState message={error} onRetry={reload} />
        </Card>
      ) : shown.length === 0 ? (
        <Card>
          <EmptyState icon={Megaphone} title="No announcements" message="Nothing to show for this filter." />
        </Card>
      ) : (
        <div className="space-y-4">
          {shown.map((a) => (
            <AnnouncementCard key={a.id} announcement={a} />
          ))}
        </div>
      )}
    </>
  )
}
