import { useState, useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import AddReading from './pages/AddReading'
import AllReadings from './pages/AllReadings'
import UserSummary from './pages/UserSummary'
import { ToastProvider } from './ToastContext'
import axios from 'axios'

export default function App() {
  const [activePage, setActivePage] = useState('dashboard')
  const [apiStatus, setApiStatus] = useState('checking')

  useEffect(() => {
    axios.get('/api/readings')
      .then(() => setApiStatus('online'))
      .catch(() => setApiStatus('offline'))
  }, [])

  const pages = {
    dashboard: <Dashboard />,
    add: <AddReading />,
    readings: <AllReadings />,
    user: <UserSummary />,
  }

  return (
    <ToastProvider>
      <div className="app-layout">
        <Sidebar activePage={activePage} setActivePage={setActivePage} apiStatus={apiStatus} />
        <main className="main-content">
          {pages[activePage]}
        </main>
      </div>
    </ToastProvider>
  )
}
