// api/metrics.js
// REST endpoint — called by the React frontend on load + realtime fallback

import { createClient } from '@supabase/supabase-js'

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
)

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Cache-Control', 'no-store')

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' })
  }

  try {
    const now     = new Date()
    const oneHourAgo  = new Date(now - 60 * 60 * 1000).toISOString()
    const twoMinsAgo  = new Date(now - 2 * 60 * 1000).toISOString()

    const [
      { data: latestTraffic, error: e1 },
      { data: historical,    error: e2 },
      { data: devices,       error: e3 },
      { data: anomalies,     error: e4 }
    ] = await Promise.all([

      // Latest snapshot per device (last 2 minutes)
      supabase
        .from('traffic_logs')
        .select('device_id, wing, timestamp, download_mbps, upload_mbps, total_mbps, latency_ms, packet_loss')
        .gte('timestamp', twoMinsAgo)
        .order('timestamp', { ascending: false }),

      // Historical data for line chart (last 60 minutes)
      supabase
        .from('traffic_logs')
        .select('wing, timestamp, total_mbps')
        .gte('timestamp', oneHourAgo)
        .order('timestamp', { ascending: true }),

      // All devices with current status
      supabase
        .from('devices')
        .select('*')
        .order('wing')
        .order('device_id'),

      // Unresolved anomalies
      supabase
        .from('anomalies')
        .select('*')
        .eq('resolved', false)
        .order('detected_at', { ascending: false })
        .limit(25)
    ])

    if (e1 || e2 || e3 || e4) {
      throw new Error(e1?.message || e2?.message || e3?.message || e4?.message)
    }

    // Aggregate latest traffic per wing for the bar chart
    const wingTotals = {}
    ;['A', 'B', 'C', 'D'].forEach(w => { wingTotals[w] = { download: 0, upload: 0, total: 0, devices: 0 } })

    // Deduplicate: latest reading per device
    const seenDevices = new Set()
    latestTraffic?.forEach(row => {
      if (!seenDevices.has(row.device_id)) {
        seenDevices.add(row.device_id)
        if (wingTotals[row.wing]) {
          wingTotals[row.wing].download += row.download_mbps
          wingTotals[row.wing].upload   += row.upload_mbps
          wingTotals[row.wing].total    += row.total_mbps
          wingTotals[row.wing].devices  += 1
        }
      }
    })

    return res.status(200).json({
      wingTotals,
      latestTraffic,
      historical,
      devices,
      anomalies,
      fetchedAt: now.toISOString()
    })

  } catch (err) {
    console.error('[NetVigil Metrics Error]', err)
    return res.status(500).json({ error: err.message })
  }
}
