import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useMetrics() {
  const [data, setData]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)
  const [lastUpdated, setLastUpdated] = useState(null)

  const fetchMetrics = useCallback(async () => {
    try {
      const res = await fetch('/api/metrics')
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const json = await res.json()
      setData(json)
      setLastUpdated(new Date())
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchMetrics()

    // Supabase Realtime — refetch whenever a new traffic row is inserted
    const channel = supabase
      .channel('netvigil-realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'traffic_logs' },
        () => fetchMetrics()
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'anomalies' },
        () => fetchMetrics()
      )
      .subscribe()

    // Fallback poll every 90s (in case realtime misses an event)
    const interval = setInterval(fetchMetrics, 90_000)

    return () => {
      supabase.removeChannel(channel)
      clearInterval(interval)
    }
  }, [fetchMetrics])

  return { data, loading, error, lastUpdated, refresh: fetchMetrics }
}
