import Dashboard from './components/Dashboard'
import { useMetrics } from './hooks/useMetrics'

export default function App() {
  const { data, loading, error, lastUpdated, refresh } = useMetrics()

  return (
    <Dashboard
      data={data}
      loading={loading}
      error={error}
      lastUpdated={lastUpdated}
      onRefresh={refresh}
    />
  )
}
