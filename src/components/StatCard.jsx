export default function StatCard({ label, value, unit, sub, color = 'teal', icon }) {
  const colors = {
    teal:   'text-teal-400 border-teal-500/30 bg-teal-500/5',
    amber:  'text-amber-400 border-amber-500/30 bg-amber-500/5',
    red:    'text-red-400   border-red-500/30   bg-red-500/5',
    blue:   'text-blue-400  border-blue-500/30  bg-blue-500/5',
    purple: 'text-purple-400 border-purple-500/30 bg-purple-500/5'
  }

  return (
    <div className={`card border ${colors[color]} flex flex-col gap-1`}>
      <div className="flex items-center justify-between">
        <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">{label}</span>
        {icon && <span className="text-lg">{icon}</span>}
      </div>
      <div className="flex items-end gap-1 mt-1">
        <span className={`text-3xl font-mono font-bold ${colors[color].split(' ')[0]}`}>
          {value ?? '—'}
        </span>
        {unit && <span className="text-sm text-gray-400 mb-1">{unit}</span>}
      </div>
      {sub && <p className="text-xs text-gray-500 mt-0.5">{sub}</p>}
    </div>
  )
}
