import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function Leaves() {
  const { user } = useAuth()
  const [leaves, setLeaves] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ type: 'sick', start_date: '', end_date: '', reason: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadData() }, [user])

  async function loadData() {
    if (!user) return
    const { data } = await supabase.from('leaves').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    setLeaves(data || [])
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    await supabase.from('leaves').insert([{ ...form, user_id: user.id }])
    setForm({ type: 'sick', start_date: '', end_date: '', reason: '' })
    setShowForm(false)
    loadData()
  }

  async function handleDelete(id) {
    if (!confirm('Delete this leave request?')) return
    await supabase.from('leaves').delete().eq('id', id)
    loadData()
  }

  const approved = leaves.filter(l => l.status === 'approved').length
  const pending = leaves.filter(l => l.status === 'pending').length
  const rejected = leaves.filter(l => l.status === 'rejected').length

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>

  return (
    <div className="dashboard-page student-page">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header"><svg className="brand-logo-sm" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" rx="6" fill="#0d9488"/><path d="M10 22L16 10L22 22H10Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/><circle cx="16" cy="17" r="2.5" fill="white"/></svg><span className="sidebar-title">Student Portal</span></div>
        <nav className="sidebar-nav">
          <Link to="/dashboard"><button>📊 Dashboard</button></Link>
          <Link to="/projects"><button>📁 Projects</button></Link>
          <Link to="/assignments"><button>📝 Assignments</button></Link>
          <Link to="/attendance"><button>📅 Attendance</button></Link>
          <button className="active">🏥 Leaves</button>
          <Link to="/notifications"><button>🔔 Notifications</button></Link>
          <Link to="/certificates"><button>🎓 Certificates</button></Link>
          <Link to="/resources"><button>📚 Resources</button></Link>
          <Link to="/forum"><button>💬 Forum</button></Link>
          <Link to="/fees"><button>💰 Fees</button></Link>
          <Link to="/leaderboard"><button>🏆 Leaderboard</button></Link>
          <Link to="/timetable"><button>🗓️ Timetable</button></Link>
          <Link to="/settings"><button>⚙️ Settings</button></Link>
          <Link to="/profile"><button>👤 My Profile</button></Link>
        </nav>
      </aside>
      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Leave Requests</h1>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : '+ Apply Leave'}</button>
        </div>

        <div className="stats-grid mini">
          <div className="stat-box green"><div className="stat-box-value">{approved}</div><div className="stat-box-label">Approved</div></div>
          <div className="stat-box orange"><div className="stat-box-value">{pending}</div><div className="stat-box-label">Pending</div></div>
          <div className="stat-box red"><div className="stat-box-value">{rejected}</div><div className="stat-box-label">Rejected</div></div>
          <div className="stat-box blue"><div className="stat-box-value">{leaves.length}</div><div className="stat-box-label">Total</div></div>
        </div>

        {showForm && (
          <form className="dashboard-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group"><label>Leave Type</label>
                <select value={form.type} onChange={e => setForm({ ...form, type: e.target.value })}>
                  <option value="sick">Sick Leave</option>
                  <option value="casual">Casual Leave</option>
                  <option value="emergency">Emergency Leave</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group"><label>Start Date</label><input type="date" value={form.start_date} onChange={e => setForm({ ...form, start_date: e.target.value })} required /></div>
              <div className="form-group"><label>End Date</label><input type="date" value={form.end_date} onChange={e => setForm({ ...form, end_date: e.target.value })} required /></div>
            </div>
            <div className="form-group"><label>Reason</label><textarea value={form.reason} onChange={e => setForm({ ...form, reason: e.target.value })} rows={3} required /></div>
            <button type="submit" className="btn btn-primary">Submit Request</button>
          </form>
        )}

        <div className="cards-grid">
          {leaves.map(l => (
            <div key={l.id} className={`data-card ${l.status}`}>
              <div className="data-card-header">
                <h3>{l.type.charAt(0).toUpperCase() + l.type.slice(1)} Leave</h3>
                <span className={`badge badge-${l.status}`}>{l.status}</span>
              </div>
              <p className="data-card-desc">{l.reason}</p>
              <div className="data-card-footer">
                <span>{new Date(l.start_date).toLocaleDateString()} → {new Date(l.end_date).toLocaleDateString()}</span>
              </div>
              {l.admin_notes && <div className="data-card-feedback">💬 {l.admin_notes}</div>}
              <button className="btn-sm btn-danger" onClick={() => handleDelete(l.id)}>Delete</button>
            </div>
          ))}
          {leaves.length === 0 && <p className="empty-state">No leave requests submitted.</p>}
        </div>
      </main>
    </div>
  )
}

export default Leaves
