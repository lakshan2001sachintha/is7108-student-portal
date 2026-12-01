import { useCallback, useEffect, useRef, useState } from 'react'
import { getErrorMessage } from '../api/client'

// Loads data from an API function and tracks loading / error state.
//   const { data, loading, error, reload, setData } = useFetch(() => getCourses(search), [search])
// The request runs again when a value in `deps` changes or when reload() is called.
export function useFetch(fetcher, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  const fetcherRef = useRef(fetcher)
  useEffect(() => {
    fetcherRef.current = fetcher
  })

  const key = JSON.stringify(deps)

  useEffect(() => {
    let active = true // ignore responses that arrive after a newer request
    fetcherRef
      .current()
      .then((result) => {
        if (!active) return
        setData(result)
        setError('')
      })
      .catch((err) => active && setError(getErrorMessage(err)))
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [key, version])

  // reload() shows the loader again, reload({ silent: true }) refreshes in the background
  const reload = useCallback(({ silent = false } = {}) => {
    if (!silent) setLoading(true)
    setVersion((v) => v + 1)
  }, [])

  return { data, loading, error, reload, setData }
}
