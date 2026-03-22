import { formatDistanceToNow } from 'date-fns'

const ANOMALY_META = {
  bandwidth_hog: { label: 'Bandwidth hog', color: 'amber', icon: '⚡' },
  high_latency:  { label: 'High latency',  color: 'red',   icon: '⏱' },
  packet_loss:   { label: 'Packet loss',   color: 'red',   icon: '⚠' },
}

const colorMap = {
  amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
  red:   'text-red-400   bg-red-500/10   border-red-500/20',
}

export default function AnomalyTable({ anomalies }) {
  const list = anomalies ?? []

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-sm font-mono text-gray-400 uppercase tracking-widest">
          Anomaly log
        </h2>
        {list.length > 0 && (
          <span className="badge-anomaly">{list.length} active</span>
        )}
      </div>

      {list.length === 0 ? (
        <div className="py-8 text-center text-gray-600 font-mono text-sm">
          No active anomalies — network is within fair-use policy
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs font-mono text-gray-600 border-b border-gray-700">
                <th className="pb-2 pr-4">Type</th>
                <th className="pb-2 pr-4">Device</th>
                <th className="pb-2 pr-4">Wing</th>
                <th className="pb-2 pr-4">Usage</th>
                <th className="pb-2">Detected</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800">
              {list.map(a => {
                const meta = ANOMALY_META[a.anomaly_type] ?? { label: a.anomaly_type, color: 'amber', icon: '?' }
                return (
                  <tr key={a.id} className="hover:bg-gray-700/30 transition-colors">
                    <td className="py-2.5 pr-4">
                      <span className={`inline-flex items-center gap-1 text-xs font-mono px-2 py-0.5 rounded-full border ${colorMap[meta.color]}`}>
                        {meta.icon} {meta.label}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-gray-300 text-xs">{a.device_id}</td>
                    <td className="py-2.5 pr-4">
                      <span className="font-mono text-xs text-gray-400 bg-gray-700 px-2 py-0.5 rounded">
                        Wing {a.wing}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-xs">
                      {a.actual_mbps != null ? (
                        <span className="text-amber-400">
                          {parseFloat(a.actual_mbps).toFixed(1)} Mbps
                          {a.threshold_mbps && (
                            <span className="text-gray-600"> / {a.threshold_mbps} limit</span>
                          )}
                        </span>
                      ) : '—'}
                    </td>
                    <td className="py-2.5 text-gray-500 font-mono text-xs">
                      {formatDistanceToNow(new Date(a.detected_at), { addSuffix: true })}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
