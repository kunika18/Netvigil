# NetVigil — Intelligent Network Usage Analytics

> An SDN-based network monitoring dashboard for high-density hostel environments.
> Built with React, Node.js (Vercel Serverless), Supabase, and Chart.js.

![NetVigil Dashboard](https://via.placeholder.com/900x500/0f1624/14b8a6?text=NetVigil+Dashboard)

## Live Demo
🔗 **[netvigil.vercel.app](https://netvigil.vercel.app)** ← replace with your real URL

---

## Tech Stack

| Layer       | Technology                        |
|-------------|-----------------------------------|
| Frontend    | React 18, Chart.js, Tailwind CSS  |
| Backend     | Node.js, Vercel Serverless Functions |
| Database    | Supabase (PostgreSQL + Realtime)  |
| Scheduler   | cron-job.org (polls every 60s)    |
| Hosting     | Vercel (free, always-on)          |

---

## Features

- **Real-time dashboard** — wing-wise bandwidth, device status, latency
- **Automated anomaly detection** — flags bandwidth hogs beyond fair-use threshold
- **Historical analytics** — 60-minute traffic trend per wing
- **Digital twin** — simulates a Cisco Packet Tracer hostel topology (swappable with real REST API)
- **Serverless poller** — no always-on server needed; runs on cron-job.org + Vercel Functions

---

## Project Structure

```
netvigil/
├── api/
│   ├── poll.js          # Poller — called by cron-job.org every 60s
│   └── metrics.js       # REST endpoint — serves data to frontend
├── src/
│   ├── components/
│   │   ├── Dashboard.jsx
│   │   ├── StatCard.jsx
│   │   ├── BandwidthChart.jsx
│   │   ├── TrafficChart.jsx
│   │   ├── DeviceStatus.jsx
│   │   └── AnomalyTable.jsx
│   ├── hooks/
│   │   └── useMetrics.js  # Supabase Realtime + fetch hook
│   ├── lib/
│   │   └── supabase.js
│   └── main.jsx
├── supabase/
│   └── schema.sql         # Run this in Supabase SQL Editor
├── .env.example
└── vercel.json
```

---

## Setup Guide

### 1. Clone and install
```bash
git clone https://github.com/yourusername/netvigil.git
cd netvigil
npm install
```

### 2. Create Supabase project
1. Go to [supabase.com](https://supabase.com) → New project
2. Open **SQL Editor** → paste contents of `supabase/schema.sql` → Run
3. Go to **Settings → API** → copy your URL and keys

### 3. Set environment variables
```bash
cp .env.example .env
# Fill in your Supabase URL, anon key, service key, and CRON_SECRET
```

### 4. Run locally
```bash
npm run dev
# Frontend: http://localhost:5173
# API routes need Vercel CLI for local testing:
npx vercel dev
```

### 5. Deploy to Vercel
```bash
npx vercel
# Set all env vars in Vercel Dashboard → Settings → Environment Variables
```

### 6. Set up cron-job.org
1. Go to [cron-job.org](https://cron-job.org) → Create job
2. URL: `https://your-app.vercel.app/api/poll`
3. Schedule: Every minute
4. Headers: `Authorization: Bearer <your CRON_SECRET>`

---

## Switching to Real Cisco API

In `api/poll.js`, set your `.env`:
```
DATA_SOURCE=cisco
CISCO_CONTROLLER_URL=http://your-packet-tracer-ip:port
CISCO_USERNAME=admin
CISCO_PASSWORD=yourpassword
```
Then uncomment and implement the `fetchCiscoData()` function.

---

## Architecture

```
cron-job.org (every 60s)
      │
      ▼
Vercel /api/poll  ──── Cisco REST API (or mock data)
      │
      ▼
Supabase PostgreSQL (traffic_logs, anomalies, devices)
      │
      ▼  (Realtime pub/sub)
React Dashboard  ──── Chart.js visualizations
```

---

*Made by [Your Name] · CSE · [Your College]*
