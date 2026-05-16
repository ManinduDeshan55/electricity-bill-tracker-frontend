import { useState, useEffect } from 'react'
import { Save, X } from 'lucide-react'

const defaultForm = {
  userId: '',
  month: '',
  previousUnits: '',
  currentUnits: '',
  ratePerUnit: 10,
  notes: '',
}

export default function ReadingForm({ onSubmit, onCancel, initialData = null, loading }) {
  const [form, setForm] = useState(defaultForm)

  useEffect(() => {
    if (initialData) {
      setForm({
        userId: initialData.userId || '',
        month: initialData.month || '',
        previousUnits: initialData.previousUnits ?? '',
        currentUnits: initialData.currentUnits ?? '',
        ratePerUnit: initialData.ratePerUnit ?? 10,
        notes: initialData.notes || '',
      })
    } else {
      setForm(defaultForm)
    }
  }, [initialData])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit({
      ...form,
      previousUnits: parseFloat(form.previousUnits),
      currentUnits: parseFloat(form.currentUnits),
      ratePerUnit: parseFloat(form.ratePerUnit),
    })
  }

  const unitsConsumed = form.currentUnits && form.previousUnits
    ? Math.max(0, parseFloat(form.currentUnits) - parseFloat(form.previousUnits))
    : null

  const estimatedBill = unitsConsumed !== null && form.ratePerUnit
    ? (unitsConsumed * parseFloat(form.ratePerUnit)).toFixed(2)
    : null

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">User ID *</label>
          <input
            className="form-input"
            type="text"
            name="userId"
            value={form.userId}
            onChange={handleChange}
            placeholder="e.g. user_001"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Month (YYYY-MM) *</label>
          <input
            className="form-input"
            type="month"
            name="month"
            value={form.month}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Previous Reading (kWh) *</label>
          <input
            className="form-input"
            type="number"
            name="previousUnits"
            value={form.previousUnits}
            onChange={handleChange}
            placeholder="0"
            min="0"
            step="0.01"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Current Reading (kWh) *</label>
          <input
            className="form-input"
            type="number"
            name="currentUnits"
            value={form.currentUnits}
            onChange={handleChange}
            placeholder="0"
            min="0"
            step="0.01"
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Rate per Unit (LKR)</label>
          <input
            className="form-input"
            type="number"
            name="ratePerUnit"
            value={form.ratePerUnit}
            onChange={handleChange}
            placeholder="10"
            min="0"
            step="0.01"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Notes</label>
          <input
            className="form-input"
            type="text"
            name="notes"
            value={form.notes}
            onChange={handleChange}
            placeholder="Optional notes..."
          />
        </div>
      </div>

      {unitsConsumed !== null && (
        <div style={{
          marginTop: 16,
          padding: '12px 16px',
          background: 'var(--bg-secondary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius)',
          display: 'flex',
          gap: 32,
        }}>
          <div>
            <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 4 }}>Units Consumed</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, color: 'var(--accent)' }}>{unitsConsumed.toFixed(2)} kWh</div>
          </div>
          {estimatedBill !== null && (
            <div>
              <div style={{ fontSize: 10, letterSpacing: '0.15em', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 4 }}>Estimated Bill</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 18, color: 'var(--accent-green)' }}>LKR {estimatedBill}</div>
            </div>
          )}
        </div>
      )}

      <div className="form-actions">
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? <span className="loading-spinner" style={{ width: 14, height: 14 }} /> : <Save size={14} />}
          {initialData ? 'Update Reading' : 'Save Reading'}
        </button>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel}>
            <X size={14} />
            Cancel
          </button>
        )}
      </div>
    </form>
  )
}
