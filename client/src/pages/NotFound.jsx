import { Link } from 'react-router'
import { ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { homePathFor } from '../utils/routes'

export default function NotFound() {
  const { user } = useAuth()
  return (
    <div className="grid min-h-[70vh] place-items-center px-6 text-center">
      <title>Page not found · Student Service Portal</title>
      <div>
        <p className="bg-linear-to-r from-indigo-600 to-violet-600 bg-clip-text text-8xl font-black text-transparent">
          404
        </p>
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Page not found</h1>
        <p className="mt-2 text-slate-500">The page you are looking for could not be found.</p> 
        <Link
          to={user ? homePathFor(user) : '/login'}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-500"
        >
          <ArrowLeft className="size-4" /> Back to home
        </Link>
      </div>
    </div>
  )
}
