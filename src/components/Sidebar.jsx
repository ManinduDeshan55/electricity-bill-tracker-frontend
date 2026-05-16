import { LayoutDashboard, PlusCircle, List, User, Zap } from 'lucide-react'

export default function Sidebar({ activePage, setActivePage, apiStatus }) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'add', label: 'Add Reading', icon: PlusCircle },
    { id: 'readings', label: 'All Readings', icon: List },
    { id: 'user', label: 'User Summary', icon: User },
  ]

  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <div className="logo-mark">
          <div className="logo-icon">
            <Zap size={18} />
          </div>
          <div>
            <div className="logo-text">Bill<br />Tracker</div>
            <div className="logo-sub">⚡ Power Monitor</div>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <div className="nav-section-label">Navigation</div>
        {navItems.map(item => {
          const Icon = item.icon
          return (
            <button
              key={item.id}
              className={`nav-item ${activePage === item.id ? 'active' : ''}`}
              onClick={() => setActivePage(item.id)}
            >
              <Icon size={16} />
              {item.label}
            </button>
          )
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="status-indicator">
          <div className={`status-dot ${apiStatus === 'online' ? '' : 'offline'}`} />
          <span>API {apiStatus === 'online' ? 'Online' : 'Offline'}</span>
        </div>
      </div>
    </aside>
  )
}
