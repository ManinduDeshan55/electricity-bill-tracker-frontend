import { useState } from 'react'
import ReadingForm from '../components/ReadingForm'
import { readingsAPI } from '../api'
import { useToast } from '../ToastContext'
import { CheckCircle } from 'lucide-react'

export default function AddReading() {
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const { addToast } = useToast()

  const handleSubmit = async (data) => {
    setLoading(true)
    setSuccess(false)
    try {
      await readingsAPI.create(data)
      addToast('Reading saved successfully!', 'success')
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to save reading'
      addToast(msg, 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="top-bar">
        <div className="page-title">Add Meter Reading</div>
      </div>

      <div className="page-content">
        <div className="card animate-in" style={{ maxWidth: 800 }}>
          <div className="card-header">
            <div className="card-title">New Reading Entry</div>
            {success && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--accent-green)' }}>
                <CheckCircle size={14} />
                Saved!
              </div>
            )}
          </div>
          <ReadingForm onSubmit={handleSubmit} loading={loading} />
        </div>

        <div className="card animate-in" style={{ maxWidth: 800, marginTop: 20, animationDelay: '100ms' }}>
          <div className="card-header">
            <div className="card-title">Field Guide</div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
            {[
              { label: 'User ID', desc: 'Unique identifier for the household or user. E.g. house_01' },
              { label: 'Month', desc: 'The billing month in YYYY-MM format, e.g. 2025-03' },
              { label: 'Previous Reading', desc: 'The meter reading at the start of the month (kWh)' },
              { label: 'Current Reading', desc: 'The meter reading at the end of the month (kWh)' },
              { label: 'Rate per Unit', desc: 'Price per kWh in LKR. Default is 10 LKR/unit' },
            ].map(item => (
              <div key={item.label} style={{
                background: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius)',
                padding: '12px 14px',
              }}>
                <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--accent)', marginBottom: 6 }}>{item.label}</div>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', lineHeight: 1.5 }}>{item.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
