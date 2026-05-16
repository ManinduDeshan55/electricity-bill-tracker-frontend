# Electricity Bill Tracker — Frontend

React + Vite frontend for the Electricity Bill Tracker API.

## Tech Stack
- React 18
- Vite (dev server + build)
- Axios (API calls)
- Recharts (charts)
- Lucide React (icons)

## Setup & Run

```bash
npm install
npm run dev
```

Open http://localhost:3000

## Backend Connection
The frontend proxies `/api` requests to `http://localhost:5000` via Vite's proxy config.
Make sure your backend (`electricity-bill-tracker`) is running on port 5000.

## Features
- Dashboard with stats & area chart
- Add/edit/delete meter readings
- Search & filter all readings
- Per-user summary with bar chart
- Real-time API status indicator
- Toast notifications
