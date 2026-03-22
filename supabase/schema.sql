-- ============================================================
-- NetVigil — Supabase Schema
-- Run this in: Supabase Dashboard > SQL Editor > New Query
-- ============================================================

-- 1. Devices table — stores each simulated network node
CREATE TABLE IF NOT EXISTS devices (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id     TEXT UNIQUE NOT NULL,
  name          TEXT NOT NULL,
  wing          TEXT NOT NULL CHECK (wing IN ('A', 'B', 'C', 'D')),
  ip_address    TEXT,
  device_type   TEXT DEFAULT 'endpoint' CHECK (device_type IN ('router', 'switch', 'endpoint')),
  status        TEXT DEFAULT 'online'   CHECK (status IN ('online', 'offline')),
  last_seen     TIMESTAMPTZ DEFAULT NOW(),
  created_at    TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Traffic logs — time-series bandwidth readings
CREATE TABLE IF NOT EXISTS traffic_logs (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id     TEXT NOT NULL REFERENCES devices(device_id) ON DELETE CASCADE,
  wing          TEXT NOT NULL,
  timestamp     TIMESTAMPTZ DEFAULT NOW(),
  download_mbps NUMERIC(10,2) NOT NULL,
  upload_mbps   NUMERIC(10,2) NOT NULL,
  total_mbps    NUMERIC(10,2) NOT NULL,
  packet_loss   NUMERIC(5,2)  DEFAULT 0,
  latency_ms    INTEGER       DEFAULT 0
);

-- 3. Anomalies — fair-use policy violations
CREATE TABLE IF NOT EXISTS anomalies (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id       TEXT NOT NULL,
  wing            TEXT NOT NULL,
  detected_at     TIMESTAMPTZ DEFAULT NOW(),
  anomaly_type    TEXT NOT NULL CHECK (anomaly_type IN ('bandwidth_hog', 'high_latency', 'packet_loss')),
  threshold_mbps  NUMERIC(10,2),
  actual_mbps     NUMERIC(10,2),
  resolved        BOOLEAN DEFAULT FALSE,
  resolved_at     TIMESTAMPTZ
);

-- Indexes for fast time-series queries
CREATE INDEX IF NOT EXISTS idx_traffic_timestamp  ON traffic_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_traffic_device      ON traffic_logs(device_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_traffic_wing        ON traffic_logs(wing, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_anomalies_resolved  ON anomalies(resolved, detected_at DESC);

-- Enable Realtime on traffic_logs so frontend gets live updates
ALTER PUBLICATION supabase_realtime ADD TABLE traffic_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE anomalies;

-- Auto-cleanup: delete traffic logs older than 7 days (keeps DB small on free tier)
-- Run this as a Supabase scheduled function or cron-job.org once a day
-- DELETE FROM traffic_logs WHERE timestamp < NOW() - INTERVAL '7 days';
