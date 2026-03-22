// api/poll.js
// Called by cron-job.org every 60 seconds
// Simulates polling a Cisco Network Controller REST API
// Switch DATA_SOURCE env var to 'cisco' to use real hardware

import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
)

const WINGS = ['A', 'B', 'C', 'D']
const FAIR_USE_THRESHOLD_MBPS = 50  // Fair-use policy limit per device
const DEVICES_PER_WING = { A: 5, B: 4, C: 5, D: 3 }  // Simulated hostel topology

// ── Mock Data Generator ─────────────────────────────────────────────────────
// Produces realistic traffic patterns:
//   - Base load follows a time-of-day curve (heavy 8pm–1am, light 3am–8am)
//   - 10% chance of bandwidth spike per device (streaming, game update, etc.)
//   - 5% chance of a device going offline
function generateMockData() {
  const hour = new Date().getHours()
  // Peak hours multiplier (simulates hostel usage patterns)
  const peakMultiplier = (hour >= 20 || hour <= 1) ? 1.6
    : (hour >= 8 && hour <= 10) ? 1.2
    : (hour >= 3 && hour <= 6) ? 0.3
    : 1.0

  const devices = []

  WINGS.forEach(wing => {
    const count = DEVICES_PER_WING[wing]
    for (let i = 1; i <= count; i++) {
      const isOffline = Math.random() < 0.05
      const hasSpike  = Math.random() < 0.10

      const base     = (Math.random() * 40 + 5) * peakMultiplier
      const spike    = hasSpike ? Math.random() * 90 : 0
      const download = Math.min(parseFloat((base + spike).toFixed(2)), 150)
      const upload   = parseFloat((download * (0.08 + Math.random() * 0.2)).toFixed(2))

      devices.push({
        device_id:    `wing-${wing}-node-${i}`,
        name:         `Wing ${wing} — Node ${i}`,
        wing,
        ip_address:   `10.0.${wing.charCodeAt(0) - 64}.${i}`,
        device_type:  i === 1 ? 'router' : i === 2 ? 'switch' : 'endpoint',
        status:       isOffline ? 'offline' : 'online',
        download_mbps: isOffline ? 0 : download,
        upload_mbps:   isOffline ? 0 : upload,
        total_mbps:    isOffline ? 0 : parseFloat((download + upload).toFixed(2)),
        packet_loss:   parseFloat((Math.random() * 1.5).toFixed(2)),
        latency_ms:    Math.floor(Math.random() * 40 + 5)
      })
    }
  })

  return devices
}

// ── Real Cisco Controller Fetcher ───────────────────────────────────────────
// Uncomment & implement when you have real Packet Tracer REST API running
// async function fetchCiscoData() {
//   const base = process.env.CISCO_CONTROLLER_URL
//   const auth = Buffer.from(`${process.env.CISCO_USERNAME}:${process.env.CISCO_PASSWORD}`).toString('base64')
//   const headers = { 'Authorization': `Basic ${auth}`, 'Content-Type': 'application/json' }
//
//   const [devicesRes, statsRes] = await Promise.all([
//     fetch(`${base}/api/v1/network/devices`, { headers }),
//     fetch(`${base}/api/v1/network/statistics`, { headers })
//   ])
//   const devices = await devicesRes.json()
//   const stats   = await statsRes.json()
//   // ...map to your schema format
// }

// ── Handler ─────────────────────────────────────────────────────────────────
export default async function handler(req, res) {
  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  // Validate secret — cron-job.org sends this as Authorization header
  const auth = req.headers['authorization']
  if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const source  = process.env.DATA_SOURCE || 'mock'
    const devices = source === 'cisco'
      ? await fetchCiscoData()   // swap in when ready
      : generateMockData()

    const timestamp = new Date().toISOString()

    // 1. Upsert device states
    await supabase.from('devices').upsert(
      devices.map(d => ({
        device_id:   d.device_id,
        name:        d.name,
        wing:        d.wing,
        ip_address:  d.ip_address,
        device_type: d.device_type,
        status:      d.status,
        last_seen:   timestamp
      })),
      { onConflict: 'device_id' }
    )

    // 2. Insert traffic readings (only for online devices)
    const onlineDevices = devices.filter(d => d.status === 'online')
    if (onlineDevices.length > 0) {
      await supabase.from('traffic_logs').insert(
        onlineDevices.map(d => ({
          device_id:    d.device_id,
          wing:         d.wing,
          timestamp,
          download_mbps: d.download_mbps,
          upload_mbps:   d.upload_mbps,
          total_mbps:    d.total_mbps,
          packet_loss:   d.packet_loss,
          latency_ms:    d.latency_ms
        }))
      )
    }

    // 3. Detect & log anomalies (bandwidth hogs + high latency)
    const anomalies = []
    devices.forEach(d => {
      if (d.total_mbps > FAIR_USE_THRESHOLD_MBPS) {
        anomalies.push({
          device_id:     d.device_id,
          wing:          d.wing,
          detected_at:   timestamp,
          anomaly_type:  'bandwidth_hog',
          threshold_mbps: FAIR_USE_THRESHOLD_MBPS,
          actual_mbps:   d.total_mbps
        })
      }
      if (d.latency_ms > 80) {
        anomalies.push({
          device_id:    d.device_id,
          wing:         d.wing,
          detected_at:  timestamp,
          anomaly_type: 'high_latency',
          actual_mbps:  d.total_mbps
        })
      }
    })

    if (anomalies.length > 0) {
      await supabase.from('anomalies').insert(anomalies)
    }

    return res.status(200).json({
      success:   true,
      source,
      polled:    devices.length,
      online:    onlineDevices.length,
      anomalies: anomalies.length,
      timestamp
    })

  } catch (err) {
    console.error('[NetVigil Poller Error]', err)
    return res.status(500).json({ error: err.message })
  }
}
