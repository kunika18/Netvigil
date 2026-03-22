import { Line } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  PointElement, LineElement,
  Title, Tooltip, Legend, Filler
} from 'chart.js'
import { format } from 'date-fns'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend, Filler)

const WING_LINE_COLORS = {
  A: { border: '#14b8a6', bg: 'rgba(20,184,166,0.08)' },
  B: { border: '#6366f1', bg: 'rgba(99,102,241,0.08)' },
  C: { border: '#f59e0b', bg: 'rgba(245,158,11,0.08)' },
  D: { border: '#ec4899', bg: 'rgba(236,72,153,0.08)' },
}

export default function TrafficChart({ historical }) {
  if (!historical || historical.length === 0) {
    return (
      <div className="card flex items-center justify-center h-64 text-gray-600 font-mono text-sm">
        Waiting for data...
      </div>
    )
  }

  // Build per-wing time series — group by minute bucket
  const buckets = {}
  historical.forEach(row => {
    const bucket = format(new Date(row.timestamp), 'HH:mm')
    if (!buckets[bucket]) buckets[bucket] = { A: 0, B: 0, C: 0, D: 0 }
    buckets[bucket][row.wing] = (buckets[bucket][row.wing] || 0) + row.total_mbps
  })

  const labels = Object.keys(buckets).slice(-30)  // last 30 minutes shown
  const wings  = ['A', 'B', 'C', 'D']

  const data = {
    labels,
    datasets: wings.map(w => ({
      label: `Wing ${w}`,
      data: labels.map(t => parseFloat((buckets[t]?.[w] ?? 0).toFixed(1))),
      borderColor: WING_LINE_COLORS[w].border,
      backgroundColor: WING_LINE_COLORS[w].bg,
      borderWidth: 2,
      pointRadius: 0,
      tension: 0.4,
      fill: false,
    }))
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: {
        labels: { color: '#9ca3af', font: { family: 'JetBrains Mono', size: 11 }, boxWidth: 12 }
      },
      tooltip: {
        callbacks: {
          label: ctx => ` Wing ${ctx.dataset.label.split(' ')[1]}: ${ctx.parsed.y} Mbps`
        }
      }
    },
    scales: {
      x: {
        ticks: {
          color: '#6b7280',
          font: { family: 'JetBrains Mono', size: 10 },
          maxTicksLimit: 8
        },
        grid: { color: 'rgba(255,255,255,0.03)' }
      },
      y: {
        ticks: { color: '#6b7280', font: { family: 'JetBrains Mono', size: 10 } },
        grid:  { color: 'rgba(255,255,255,0.05)' },
        title: { display: true, text: 'Total Mbps', color: '#6b7280', font: { size: 11 } }
      }
    }
  }

  return (
    <div className="card">
      <h2 className="text-sm font-mono text-gray-400 uppercase tracking-widest mb-4">
        Traffic — last 30 min
      </h2>
      <div style={{ height: 220 }}>
        <Line data={data} options={options} />
      </div>
    </div>
  )
}
