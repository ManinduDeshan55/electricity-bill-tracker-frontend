import { useState, useEffect } from 'react'
import { Search, RefreshCw, Pencil, Trash2, X } from 'lucide-react'
import { readingsAPI } from '../api'
import { useToast } from '../ToastContext'
import ReadingForm from '../components/ReadingForm'

export default function AllReadings() {
  const [readings, setReadings] = useState([])
  const [filtered, setFiltered] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [editTarget, setEditTarget] = useState(null)
  const [editLoading, setEditLoading] = useState(false)
  const [deleteId, setDeleteId] = useState(null)
  const { addToast } = useToast()

  const fetchReadings = () => {
    setLoading(true)
    readingsAPI.getAll()
      .then(res => {
        const data = res.data.data || []
        setReadings(data)
        setFiltered(data)
      })
      .catch(() => addToast('Failed to fetch readings', 'error'))
      .finally(() => setLoading(false))
  }

  useEffect(() => { fetchReadings() }, [])

  useEffect(() => {
    if (!search) {
      setFiltered(readings)
    } else {
      const q = search.toLowerCase()
      setFiltered(readings.filter(r =>
        r.userId.toLowerCase().includes(q) ||
        r.month.includes(q) ||
        (r.notes || '').toLowerCase().includes(q)
      ))
    }
  }, [search, readings])

  const handleEdit = async (data) => {
    setEditLoading(true)
    try {
      await readingsAPI.update(editTarget._id, data)
      addToast('Reading updated!', 'success')
      setEditTarget(null)
      fetchReadings()
    } catch (err) {
      addToast(err.response?.data?.message || 'Update failed', 'error')
    } finally {
      setEditLoading(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await readingsAPI.delete(id)
      addToast('Reading deleted', 'info')
      setDeleteId(null)
      fetchReadings()
    } catch {
      addToast('Delete failed', 'error')
    }
  }

  return (
    <div>
      <div className="top-bar">
        <div className="page-title">All Readings</div>
        <div className="top-bar-right">
          <button className="btn btn-secondary btn-sm" onClick={fetchReadings}>
            <RefreshCw size={13} />
            Refresh
          </button>
        </div>
      </div>

      <div className="page-content">
        <div className="filter-bar">
          <div className="search-input-wrap">
            <Search size={14} />
            <input
              className="form-input"
              placeholder="Search by user, month, notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
            {filtered.length} / {readings.length} records
          </div>
        </div>

        {loading ? (
          <div className="loading-center">
            <div className="loading-spinner" />
            LOADING READINGS...
          </div>
        ) : filtered.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-icon">📋</div>
              <div className="empty-title">{search ? 'No matches found' : 'No readings yet'}</div>
              <div className="empty-desc">{search ? 'Try a different search term' : 'Add your first meter reading to get started'}</div>
            </div>
          </div>
        ) : (
          <div className="card animate-in" style={{ padding: 0 }}>
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Month</th>
                    <th>Prev (kWh)</th>
                    <th>Current (kWh)</th>
                    <th>Consumed</th>
                    <th>Rate</th>
                    <th>Bill (LKR)</th>
                    <th>Notes</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(r => (
                    <tr key={r._id}>
                      <td className="td-primary">{r.userId}</td>
                      <td>{r.month}</td>
                      <td>{r.previousUnits}</td>
                      <td>{r.currentUnits}</td>
                      <td><span className="badge badge-yellow">{(r.unitsConsumed || 0).toFixed(2)}</span></td>
                      <td>{r.ratePerUnit}/unit</td>
                      <td><span className="badge badge-green">{(r.estimatedBill || 0).toFixed(2)}</span></td>
                      <td style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-display)', fontSize: 12 }}>
                        {r.notes || '—'}
                      </td>
                      <td>
                        <div className="td-actions">
                          <button className="btn btn-edit" onClick={() => setEditTarget(r)}>
                            <Pencil size={11} /> Edit
                          </button>
                          <button className="btn btn-danger" onClick={() => setDeleteId(r._id)}>
                            <Trash2 size={11} /> Del
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editTarget && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setEditTarget(null)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">Edit Reading</div>
              <button className="btn-icon" onClick={() => setEditTarget(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <ReadingForm
                initialData={editTarget}
                onSubmit={handleEdit}
                onCancel={() => setEditTarget(null)}
                loading={editLoading}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setDeleteId(null)}>
          <div className="modal" style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <div className="modal-title" style={{ color: 'var(--accent-red)' }}>Confirm Delete</div>
              <button className="btn-icon" onClick={() => setDeleteId(null)}>
                <X size={16} />
              </button>
            </div>
            <div className="modal-body">
              <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 20 }}>
                Are you sure you want to delete this reading? This action cannot be undone.
              </p>
              <div style={{ display: 'flex', gap: 12 }}>
                <button className="btn btn-danger" style={{ padding: '9px 18px' }} onClick={() => handleDelete(deleteId)}>
                  <Trash2 size={13} /> Delete
                </button>
                <button className="btn btn-secondary" onClick={() => setDeleteId(null)}>
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
