import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function Announcements() {
  const { user, isAdmin } = useAuth()
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', content: '', type: 'general', priority: 'normal' })

  useEffect(() => { loadAnnouncements() }, [])

  async function loadAnnouncements() {
    const { data } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
    setAnnouncements(data || [])
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    await supabase.from('announcements').insert([{
      ...form,
      created_by: user.id,
    }])
    setForm({ title: '', content: '', type: 'general', priority: 'normal' })
    setShowForm(false)
    loadAnnouncements()
  }

  async function deleteAnnouncement(id) {
    if (!confirm('Delete this announcement?')) return
    await supabase.from('announcements').delete().eq('id', id)
    loadAnnouncements()
  }

  const typeIcons = { general: '📢', urgent: '🚨', event: '🎉', academic: '📚', holiday: '🏖️' }
  const priorityColors = { normal: 'normal', high: 'high', critical: 'critical' }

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
          <button className="active">📢 Announcements</button>
          <Link to="/profile"><button>👤 My Profile</button></Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Announcements</h1>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ New Announcement'}
            </button>
          )}
        </div>

        {isAdmin && showForm && (
          <form className="dashboard-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Title</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                  <option value="general">General</option>
                  <option value="urgent">Urgent</option>
                  <option value="event">Event</option>
                  <option value="academic">Academic</option>
                  <option value="holiday">Holiday</option>
                </select>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Content</label>
              <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})} rows={4} required />
            </div>
            <button type="submit" className="btn btn-primary">Post Announcement</button>
          </form>
        )}

        <div className="announcements-list">
          {announcements.map(a => (
            <div key={a.id} className={`announcement-card priority-${a.priority}`}>
              <div className="announcement-header">
                <div className="announcement-type-badge">
                  {typeIcons[a.type] || '📢'} {a.type}
                </div>
                <span className={`priority-badge priority-${a.priority}`}>
                  {a.priority.toUpperCase()}
                </span>
              </div>
              <h3>{a.title}</h3>
              <p className="announcement-content">{a.content}</p>
              <div className="announcement-footer">
                <span className="announcement-date">{new Date(a.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                {isAdmin && (
                  <button className="btn-sm btn-danger" onClick={() => deleteAnnouncement(a.id)}>Delete</button>
                )}
              </div>
            </div>
          ))}
          {announcements.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">📢</div>
              <p>No announcements yet</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default Announcements
