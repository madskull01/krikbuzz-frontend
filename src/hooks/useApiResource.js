import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '../utils/errors.js'

function useApiResource(fetchResource, { refreshInterval = 0 } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    let active = true
    const controller = new AbortController()

    async function load() {
      setLoading(true)
      setError('')
      try {
        const result = await fetchResource(controller.signal)
        if (active) {
          setData(result)
        }
      } catch (requestError) {
        if (active && requestError.code !== 'ERR_CANCELED') {
          setError(getErrorMessage(requestError))
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }
    }

    load()
    const timer = refreshInterval > 0 ? window.setInterval(load, refreshInterval) : null

    return () => {
      active = false
      controller.abort()
      if (timer !== null) {
        window.clearInterval(timer)
      }
    }
  }, [fetchResource, refreshInterval, refreshKey])

  const reload = useCallback(() => setRefreshKey((key) => key + 1), [])

  return { data, loading, error, reload }
}

export default useApiResource
