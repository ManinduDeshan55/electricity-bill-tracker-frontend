import { useState } from 'react'
import { Search, User, BarChart3 } from 'lucide-react'
import { readingsAPI } from '../api'
import { useToast } from '../ToastContext'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts'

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
          <div key={i} style={{ color: p.color }}>{p.name}: {Number(p.value).toFixed(2)}</div>
        ))}
      </div>
    )
  }
  return null
}

export default function UserSummary() {
  const [userId, setUserId] = useState('')
  const [summary, setSummary] = useState(null)
  const [readings, setReadings] = useState([])
  const [loading, setLoading] = useState(false)
  const { addToast } = useToast()

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!userId.trim()) return
    setLoading(true)
    setSummary(null)
    setReadings([])
    try {
      const [summRes, readRes] = await Promise.all([
        readingsAPI.getUserSummary(userId.trim()),
        readingsAPI.getByUser(userId.trim()),
      ])
      setSummary(summRes.data.data)
      const data = readRes.data.data || []
      setReadings([...data].sort((a, b) => a.month.localeCompare(b.month)))
    } catch (err) {
      addToast(err.response?.data?.message || 'User not found', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="top-bar">
        <div className="page-title">User Summary</div>
      </div>

      <div className="page-content">
        <div className="card animate-in" style={{ maxWidth: 700, marginBottom: 24 }}>
          <div className="card-header">
            <div className="card-title">Lookup User</div>
          </div>
          <form onSubmit={handleSearch} style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <User size={14} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              <input
                className="form-input"
                style={{ paddingLeft: 36 }}
                placeholder="Enter User ID..."
                value={userId}
                onChange={e => setUserId(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading || !userId.trim()}>
              {loading
                ? <span className="loading-spinner" style={{ width: 14, height: 14 }} />
                : <Search size={14} />
              }
              Search
            </button>
          </form>
        </div>

        {summary && (
          <>
            <div className="card animate-in" style={{ marginBottom: 20 }}>
              <div className="card-header">
                <div className="card-title">
                  <span style={{ color: 'var(--accent)' }}>⚡</span> {summary.userId}
                </div>
              </div>
              <div className="summary-grid">
                <div className="summary-item">
                  <div className="summary-item-label">Total Readings</div>
                  <div className="summary-item-value">{summary.totalReadings}</div>
                </div>
                <div className="summary-item">
                  <div className="summary-item-label">Total Units</div>
                  <div className="summary-item-value">{Number(summary.totalUnitsConsumed).toFixed(2)}</div>
                </div>
                <div className="summary-item">
                  <div className="summary-item-label">Total Bill (LKR)</div>
                  <div className="summary-item-value" style={{ color: 'var(--accent-green)' }}>
                    {Number(summary.totalEstimatedBill).toLocaleString('en-US', { maximumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="summary-item">
                  <div className="summary-item-label">Avg Monthly Units</div>
                  <div className="summary-item-value">{summary.averageMonthlyUnits}</div>
                </div>
                <div className="summary-item">
                  <div className="summary-item-label">Avg Monthly Bill</div>
                  <div className="summary-item-value" style={{ color: 'var(--accent-blue)' }}>
                    {summary.averageMonthlyBill}
                  </div>
                </div>
              </div>
            </div>

            {readings.length > 0 && (
              <div className="card animate-in" style={{ marginBottom: 20 }}>
                <div className="card-header">
                  <div className="card-title">
                    <BarChart3 size={14} style={{ color: 'var(--accent)' }} />
                    Monthly Trend
                  </div>
                </div>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={readings.map(r => ({ month: r.month, units: r.unitsConsumed || 0, bill: r.estimatedBill || 0 }))} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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
                      <Bar dataKey="units" name="kWh" fill="#f59e0b" radius={[2, 2, 0, 0]} />
                      <Bar dataKey="bill" name="LKR" fill="#10b981" radius={[2, 2, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}

            <div className="card animate-in" style={{ padding: 0 }}>
              <div style={{ padding: '16px 24px', borderBottom: '1px solid var(--border)' }}>
                <div className="card-title">Reading History</div>
              </div>
              <div className="table-wrapper">
                <table>
                  <thead>
                    <tr>
                      <th>Month</th>
                      <th>Prev (kWh)</th>
                      <th>Current (kWh)</th>
                      <th>Consumed</th>
                      <th>Rate</th>
                      <th>Bill (LKR)</th>
                      <th>Notes</th>
                    </tr>
                  </thead>
                  <tbody>
                    {readings.map(r => (
                      <tr key={r._id}>
                        <td className="td-primary">{r.month}</td>
                        <td>{r.previousUnits}</td>
                        <td>{r.currentUnits}</td>
                        <td><span className="badge badge-yellow">{(r.unitsConsumed || 0).toFixed(2)}</span></td>
                        <td>{r.ratePerUnit}/unit</td>
                        <td><span className="badge badge-green">{(r.estimatedBill || 0).toFixed(2)}</span></td>
                        <td style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontSize: 12 }}>{r.notes || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {!summary && !loading && (
          <div className="card animate-in" style={{ maxWidth: 700 }}>
            <div className="empty-state">
              <div className="empty-icon">👤</div>
              <div className="empty-title">Search for a User</div>
              <div className="empty-desc">Enter a User ID above to view their complete billing history and summary statistics.</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
