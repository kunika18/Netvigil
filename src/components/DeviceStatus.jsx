export default function DeviceStatus({ devices }) {
  if (!devices || devices.length === 0) {
    return (
      <div className="card text-gray-600 font-mono text-sm text-center py-8">
        No devices found
      </div>
    )
  }

  const wings = ['A', 'B', 'C', 'D']

  return (
    <div className="card">
      <h2 className="text-sm font-mono text-gray-400 uppercase tracking-widest mb-4">
        Device status
      </h2>
      <div className="space-y-4">
        {wings.map(wing => {
          const wingDevices = devices.filter(d => d.wing === wing)
          if (wingDevices.length === 0) return null
          const online  = wingDevices.filter(d => d.status === 'online').length
          const offline = wingDevices.length - online

          return (
            <div key={wing}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-mono text-gray-400">Wing {wing}</span>
                <span className="text-xs text-gray-600">
                  <span className="text-teal-400">{online}</span> / {wingDevices.length} online
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {wingDevices.map(d => (
                  <div
                    key={d.device_id}
                    title={`${d.name}\n${d.ip_address}\nType: ${d.device_type}`}
                    className={`flex items-center gap-1.5 text-xs font-mono px-2 py-1 rounded-md border cursor-default
                      ${d.status === 'online'
                        ? 'bg-teal-500/5 border-teal-500/20 text-teal-300'
                        : 'bg-red-500/5  border-red-500/20  text-red-400'
                      }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0
                      ${d.status === 'online' ? 'bg-teal-400 pulse-dot' : 'bg-red-500'}`}
                    />
                    {d.device_id.split('-').pop().padStart(2, '0')}
                    <span className="text-gray-600">
                      {d.device_type === 'router' ? '⬡' : d.device_type === 'switch' ? '⬢' : '●'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-700 flex gap-4 text-xs font-mono text-gray-500">
        <span>⬡ router</span>
        <span>⬢ switch</span>
        <span>● endpoint</span>
      </div>
    </div>
  )
}
