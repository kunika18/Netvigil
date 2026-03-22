import { Bar } from 'react-chartjs-2'
import {
  Chart as ChartJS,
  CategoryScale, LinearScale,
  BarElement, Title, Tooltip, Legend
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend)

const WING_COLORS = {
  download: 'rgba(20, 184, 166, 0.8)',   // teal
  upload:   'rgba(99, 102, 241, 0.7)',   // indigo
}

export default function BandwidthChart({ wingTotals }) {
  if (!wingTotals) return null

  const wings = ['A', 'B', 'C', 'D']

  const data = {
    labels: wings.map(w => `Wing ${w}`),
    datasets: [
      {
        label: 'Download (Mbps)',
        data: wings.map(w => parseFloat((wingTotals[w]?.download ?? 0).toFixed(1))),
        backgroundColor: WING_COLORS.download,
        borderRadius: 6,
        borderSkipped: false,
      },
      {
        label: 'Upload (Mbps)',
        data: wings.map(w => parseFloat((wingTotals[w]?.upload ?? 0).toFixed(1))),
        backgroundColor: WING_COLORS.upload,
        borderRadius: 6,
        borderSkipped: false,
      }
    ]
  }

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: '#9ca3af', font: { family: 'JetBrains Mono', size: 11 } }
      },
      tooltip: {
        callbacks: {
          label: ctx => ` ${ctx.dataset.label}: ${ctx.parsed.y} Mbps`
        }
      }
    },
    scales: {
      x: {
        ticks: { color: '#9ca3af', font: { family: 'JetBrains Mono' } },
        grid:  { color: 'rgba(255,255,255,0.04)' }
      },
      y: {
        ticks: { color: '#9ca3af', font: { family: 'JetBrains Mono' } },
        grid:  { color: 'rgba(255,255,255,0.06)' },
        title: { display: true, text: 'Mbps', color: '#6b7280' }
      }
    }
  }

  return (
    <div className="card">
      <h2 className="text-sm font-mono text-gray-400 uppercase tracking-widest mb-4">
        Wing-wise bandwidth
      </h2>
      <div style={{ height: 220 }}>
        <Bar data={data} options={options} />
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        {wings.map(w => (
          <div key={w} className="text-center">
            <p className="text-xs text-gray-500">Wing {w}</p>
            <p className="text-sm font-mono text-teal-400">
              {(wingTotals[w]?.total ?? 0).toFixed(1)} <span className="text-gray-500 text-xs">Mbps</span>
            </p>
            <p className="text-xs text-gray-600">{wingTotals[w]?.devices ?? 0} active</p>
          </div>
        ))}
      </div>
    </div>
  )
}
