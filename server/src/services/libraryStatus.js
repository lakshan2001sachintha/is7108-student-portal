const SOAP_BASE_URL = () => process.env.SOAP_BASE_URL || 'http://localhost:8000'

// Returns 'up' if the Library SOAP service answers its health check
export async function checkLibraryStatus() {
  try {
    const response = await fetch(`${SOAP_BASE_URL()}/health`, { signal: AbortSignal.timeout(1500) })
    return response.ok ? 'up' : 'down'
  } catch {
    return 'down'
  }
}
