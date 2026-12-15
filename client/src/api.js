const base = (import.meta.env.VITE_API_URL ?? '/api').trim().replace(/\/+$/, '')
export const online = Boolean(base)

export async function api(path, method = 'GET', data) {
  const response = await fetch(base + path, {
    method,
    credentials: 'include',
    headers: data && {'Content-Type': 'application/json'},
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(15000)
  })
  if (response.status === 401 && path.startsWith('/jobs')) {
    window.dispatchEvent(new Event('session-ended'))
  }
  if (!response.headers.get('content-type')?.includes('application/json')) {
    throw new Error('Cannot reach the tracker server. Please try again.')
  }
  const result = await response.json()
  if (!response.ok || !result.success) {
    const error = new Error(result.message || 'Request failed')
    error.status = response.status
    throw error
  }
  return result.data
}
