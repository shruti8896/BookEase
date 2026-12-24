import { useCallback, useEffect, useState } from 'react'

// Loads data for an admin page.
// `load` must be wrapped in useCallback by the page: when its filters change, `load` changes
// and the data is fetched again. reload() fetches again with the same filters (e.g. after a save).
//
// We remember WHICH request the stored result belongs to. If it is not the current one,
// the page is loading. (This avoids calling setState directly inside the effect.)
export function useAdminData(load) {
  const [reloadCount, setReloadCount] = useState(0)
  const [result, setResult] = useState({ load: null, reloadCount: -1, data: null, error: null })

  useEffect(() => {
    let isCurrent = true
    load()
      .then((data) => {
        if (isCurrent) setResult({ load, reloadCount, data, error: null })
      })
      .catch((error) => {
        if (isCurrent) setResult({ load, reloadCount, data: null, error })
      })
    return () => {
      isCurrent = false
    }
  }, [load, reloadCount])

  const reload = useCallback(() => setReloadCount((count) => count + 1), [])

  const isLoading = result.load !== load || result.reloadCount !== reloadCount
  return {
    data: result.data,
    error: isLoading ? null : result.error,
    isLoading,
    // The last good data, kept while a reload runs so the page does not flash empty.
    hasData: result.data !== null,
    reload,
  }
}
