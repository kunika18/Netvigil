import { format } from 'date-fns'
import StatCard      from './StatCard'
import BandwidthChart from './BandwidthChart'
import TrafficChart  from './TrafficChart'
import DeviceStatus  from './DeviceStatus'
import AnomalyTable  from './AnomalyTable'

export default function Dashboard({ data, loading, error, lastUpdated, onRefresh }) {
  const totalBandwidth = data
    ? Object.values(data.wingTotals).reduce((s, w) => s + w.total, 0).toFixed(1)
    : null

  const onlineDevices  = data?.devices?.filter(d => d.status === 'online').length ?? null
  const totalDevices   = data?.devices?.length ?? null
  const activeAnomalies = data?.anomalies?.length ?? null

  const avgLatency = data?.latestTraffic?.length
    ? (data.latestTraffic.reduce((s, r) => s + (r.latency_ms ?? 0), 0) / data.latestTraffic.length).toFixed(0)
    : null

  return (
    <div className="min-h-screen bg-gray-950 p-4 md:p-6">

      {/* ── Header ── */}
      <header className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-teal-400 pulse-dot" />
          <h1 className="text-xl font-mono font-bold text-white tracking-tight">NetVigil</h1>
          <span className="text-xs text-gray-600 font-mono hidden sm:block">
            Network Analytics System
          </span>
        </div>

        <div className="flex items-center gap-4">
          {lastUpdated && (
            <span className="text-xs font-mono text-gray-600 hidden md:block">
              updated {format(lastUpdated, 'HH:mm:ss')}
            </span>
          )}
          <button
            onClick={onRefresh}
            disabled={loading}
            className="text-xs font-mono px-3 py-1.5 rounded-lg border border-gray-700
              text-gray-400 hover:text-teal-400 hover:border-teal-500/40
              disabled:opacity-40 transition-colors"
          >
            {loading ? 'loading...' : '↻ refresh'}
          </button>
        </div>
      </header>

      {/* ── Error Banner ── */}
      {error && (
        <div className="mb-4 px-4 py-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm font-mono">
          Error: {error}
        </div>
      )}

      {/* ── KPI Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
        <StatCard
          label="Total bandwidth"
          value={totalBandwidth}
          unit="Mbps"
          sub="All wings combined"
          color="teal"
        />
        <StatCard
          label="Devices online"
          value={onlineDevices != null ? `${onlineDevices}/${totalDevices}` : null}
          sub="Across all wings"
          color="blue"
        />
        <StatCard
          label="Active anomalies"
          value={activeAnomalies}
          sub="Fair-use violations"
          color={activeAnomalies > 0 ? 'amber' : 'teal'}
        />
        <StatCard
          label="Avg latency"
          value={avgLatency}
          unit="ms"
          sub="Network average"
          color={avgLatency > 50 ? 'red' : 'teal'}
        />
      </div>

      {/* ── Charts Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <BandwidthChart wingTotals={data?.wingTotals} />
        <TrafficChart   historical={data?.historical} />
      </div>

      {/* ── Devices + Anomalies Row ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <DeviceStatus devices={data?.devices} />
        <AnomalyTable anomalies={data?.anomalies} />
      </div>

      {/* ── Footer ── */}
      <footer className="mt-6 text-center text-xs font-mono text-gray-700">
        NetVigil — SDN Network Analytics · Built with React + Supabase + Node.js
      </footer>
    </div>
  )
}
