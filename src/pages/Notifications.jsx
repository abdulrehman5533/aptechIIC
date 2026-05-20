import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function Notifications() {
  const { user, profile } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => { loadNotifications() }, [user])

  async function loadNotifications() {
    if (!user) return
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setNotifications(data || [])
    setLoading(false)
  }

  async function markAsRead(id) {
    await supabase.from('notifications').update({ is_read: true }).eq('id', id)
    loadNotifications()
  }

  async function markAllRead() {
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', user.id).eq('is_read', false)
    loadNotifications()
  }

  async function deleteNotification(id) {
    await supabase.from('notifications').delete().eq('id', id)
    loadNotifications()
  }

  const filtered = filter === 'all' ? notifications :
    filter === 'unread' ? notifications.filter(n => !n.is_read) :
    notifications.filter(n => n.type === filter)

  const unreadCount = notifications.filter(n => !n.is_read).length

  const typeIcons = {
    project: '📁',
    assignment: '📝',
    attendance: '📅',
    leave: '🏥',
    announcement: '📢',
    system: '⚙️',
    fee: '💰',
    certificate: '🎓',
  }

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>

  return (
    <div className="dashboard-page student-page">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <svg className="brand-logo-sm" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="6" fill="#0d9488"/>
            <path d="M10 22L16 10L22 22H10Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
            <circle cx="16" cy="17" r="2.5" fill="white"/>
          </svg>
          <span className="sidebar-title">Student Portal</span>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard"><button>📊 Dashboard</button></Link>
          <Link to="/projects"><button>📁 Projects</button></Link>
          <Link to="/assignments"><button>📝 Assignments</button></Link>
          <Link to="/attendance"><button>📅 Attendance</button></Link>
          <Link to="/leaves"><button>🏥 Leaves</button></Link>
          <button className="active">🔔 Notifications</button>
          <Link to="/profile"><button>👤 My Profile</button></Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Notifications</h1>
          <div className="header-actions">
            <span className="notif-badge-count">{unreadCount} unread</span>
            {unreadCount > 0 && (
              <button className="btn btn-secondary btn-sm" onClick={markAllRead}>Mark All Read</button>
            )}
          </div>
        </div>

        <div className="filter-tabs">
          {['all', 'unread', 'project', 'assignment', 'announcement', 'fee', 'system'].map(f => (
            <button
              key={f}
              className={`filter-tab ${filter === f ? 'active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? '📋 All' : f === 'unread' ? '🔵 Unread' : typeIcons[f] || f} {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        <div className="notifications-list">
          {filtered.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">🔕</div>
              <p>No notifications found</p>
            </div>
          ) : (
            filtered.map(n => (
              <div key={n.id} className={`notification-card ${n.is_read ? 'read' : 'unread'}`}>
                <div className="notif-icon">{typeIcons[n.type] || '🔔'}</div>
                <div className="notif-content">
                  <div className="notif-top">
                    <h4>{n.title}</h4>
                    <span className="notif-time">{new Date(n.created_at).toLocaleString()}</span>
                  </div>
                  <p>{n.message}</p>
                  <div className="notif-actions">
                    {!n.is_read && (
                      <button className="btn-sm btn-primary" onClick={() => markAsRead(n.id)}>Mark Read</button>
                    )}
                    {n.link && <Link to={n.link} className="btn-sm btn-secondary" onClick={() => markAsRead(n.id)}>View</Link>}
                    <button className="btn-sm btn-danger" onClick={() => deleteNotification(n.id)}>Delete</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  )
}

export default Notifications
