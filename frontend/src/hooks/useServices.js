import { useCallback, useEffect, useState } from 'react'
import { fetchServices } from '../api/servicesApi.js'

// Loads the active services from the backend.
// status: 'loading' | 'ready' | 'error'. Call reload() for a "Try again" button.
export function useServices() {
  const [services, setServices] = useState([])
  const [status, setStatus] = useState('loading')
  const [reloadCount, setReloadCount] = useState(0)

  useEffect(() => {
    let isCurrent = true
    fetchServices()
      .then((list) => {
        if (!isCurrent) return
        setServices(list)
        setStatus('ready')
      })
      .catch(() => {
        if (isCurrent) setStatus('error')
      })
    return () => {
      isCurrent = false
    }
  }, [reloadCount])

  const reload = useCallback(() => {
    setStatus('loading')
    setReloadCount((count) => count + 1)
  }, [])

  return { services, status, reload }
}
