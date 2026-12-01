import { useEffect, useState } from 'react'
import axios from 'axios'

function App() {
  const [health, setHealth] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    axios
      .get('/api/health')
      .then((res) => setHealth(res.data.data))
      .catch(() => setError('Cannot reach the REST API on port 3000'))
  }, [])

  return (
    <main className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow p-8 max-w-lg w-full">
        <h1 className="text-2xl font-bold text-indigo-700">University Student Service Portal</h1>
        <p className="text-slate-500 mt-1">IS 7108 – Web Service Technology</p>

        <div className="mt-6 space-y-2 text-sm">
          <p className="font-semibold text-slate-700">Service status</p>
          {error && <p className="text-red-600">{error}</p>}
          {!health && !error && <p className="text-slate-500">Checking...</p>}
          {health &&
            Object.entries(health.services).map(([name, status]) => (
              <div key={name} className="flex justify-between border rounded-lg px-3 py-2">
                <span className="capitalize">{name}</span>
                <span className={status === 'up' ? 'text-green-600' : 'text-red-600'}>{status}</span>
              </div>
            ))}
        </div>
      </div>
    </main>
  )
}

export default App
