import { useState, useEffect } from 'react'
import { Zap, DollarSign, TrendingUp, Activity, RefreshCw } from 'lucide-react'
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'
import { readingsAPI } from '../api'

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius)',
        padding: '10px 14px',
        fontFamily: 'var(--font-mono)',
        fontSize: 12,
      }}>
        <div style={{ color: 'var(--text-muted)', marginBottom: 6 }}>{label}</div>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color }}>
            {p.name}: {typeof p.value === 'number' ? p.value.toFixed(2) : p.value}
          </div>
        ))}
      </div>
    )
  }
  return null
}

export default function Dashboard() {
  const [readings, setReadings] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  useEffect(() => {
    setLoading(true)
    readingsAPI.getAll()
      .then(res => setReadings(res.data.data || []))
      .catch(() => setReadings([]))
      .finally(() => setLoading(false))
  }, [refreshKey])

  const totalBill = readings.reduce((sum, r) => sum + (r.estimatedBill || 0), 0)
  const totalUnits = readings.reduce((sum, r) => sum + (r.unitsConsumed || 0), 0)
  const avgBill = readings.length ? totalBill / readings.length : 0
  const uniqueUsers = [...new Set(readings.map(r => r.userId))].length

  const chartData = [...readings]
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12)
    .map(r => ({
      month: r.month,
      units: r.unitsConsumed || 0,
      bill: r.estimatedBill || 0,
    }))

  return (
    <div>
      <div className="top-bar">
        <div className="page-title">Dashboard</div>
        <div className="top-bar-right">
          <button className="btn btn-secondary btn-sm" onClick={() => setRefreshKey(k => k + 1)}>
            <RefreshCw size={13} />
            Refresh
          </button>
        </div>
      </div>

      <div className="page-content">
        {loading ? (
          <div className="loading-center">
            <div className="loading-spinner" />
            LOADING DATA...
          </div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card accent-yellow" style={{ animationDelay: '0ms' }}>
                <div className="stat-label">Total Bill</div>
                <div className="stat-value">
                  {totalBill.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </div>
                <div className="stat-unit">LKR</div>
                <Zap size={40} className="stat-icon" />
              </div>

              <div className="stat-card accent-green" style={{ animationDelay: '60ms' }}>
                <div className="stat-label">Total Units</div>
                <div className="stat-value">
                  {totalUnits.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </div>
                <div className="stat-unit">kWh consumed</div>
                <Activity size={40} className="stat-icon" />
              </div>

              <div className="stat-card accent-blue" style={{ animationDelay: '120ms' }}>
                <div className="stat-label">Avg Monthly</div>
                <div className="stat-value">
                  {avgBill.toLocaleString('en-US', { maximumFractionDigits: 0 })}
                </div>
                <div className="stat-unit">LKR / month</div>
                <TrendingUp size={40} className="stat-icon" />
              </div>

              <div className="stat-card" style={{ animationDelay: '180ms' }}>
                <div className="stat-label">Total Readings</div>
                <div className="stat-value">{readings.length}</div>
                <div className="stat-unit">across {uniqueUsers} user{uniqueUsers !== 1 ? 's' : ''}</div>
                <DollarSign size={40} className="stat-icon" />
              </div>
            </div>

            {chartData.length > 0 ? (
              <div className="card" style={{ marginBottom: 24 }}>
                <div className="card-header">
                  <div className="card-title">Monthly Consumption Overview</div>
                </div>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorUnits" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorBill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid stroke="rgba(255,255,255,0.04)" vertical={false} />
                      <XAxis
                        dataKey="month"
                        tick={{ fill: '#475569', fontSize: 11, fontFamily: 'Share Tech Mono' }}
                        axisLine={{ stroke: '#1e2d4a' }}
                        tickLine={false}
                      />
                      <YAxis
                        tick={{ fill: '#475569', fontSize: 11, fontFamily: 'Share Tech Mono' }}
                        axisLine={false}
                        tickLine={false}
                      />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="units" name="kWh" stroke="#f59e0b" strokeWidth={2} fill="url(#colorUnits)" />
                      <Area type="monotone" dataKey="bill" name="LKR" stroke="#10b981" strokeWidth={2} fill="url(#colorBill)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ display: 'flex', gap: 24, marginTop: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                    <div style={{ width: 24, height: 2, background: '#f59e0b' }} />
                    Units (kWh)
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 11, color: 'var(--text-muted)' }}>
                    <div style={{ width: 24, height: 2, background: '#10b981' }} />
                    Bill (LKR)
                  </div>
                </div>
              </div>
            ) : (
              <div className="card">
                <div className="empty-state">
                  <div className="empty-icon">⚡</div>
                  <div className="empty-title">No Data Yet</div>
                  <div className="empty-desc">Add your first meter reading to see analytics here.</div>
                </div>
              </div>
            )}

            {readings.length > 0 && (
              <div className="card">
                <div className="card-header">
                  <div className="card-title">Recent Readings</div>
                </div>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Month</th>
                        <th>Units</th>
                        <th>Bill (LKR)</th>
                        <th>Rate</th>
                      </tr>
                    </thead>
                    <tbody>
                      {readings.slice(0, 5).map(r => (
                        <tr key={r._id}>
                          <td className="td-primary">{r.userId}</td>
                          <td>{r.month}</td>
                          <td><span className="badge badge-yellow">{(r.unitsConsumed || 0).toFixed(2)}</span></td>
                          <td><span className="badge badge-green">{(r.estimatedBill || 0).toFixed(2)}</span></td>
                          <td>{r.ratePerUnit}/unit</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
