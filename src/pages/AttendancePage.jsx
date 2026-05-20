import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function AttendancePage() {
  const { user } = useAuth()
  const [records, setRecords] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], status: 'present', notes: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadData() }, [user])

  async function loadData() {
    if (!user) return
    const { data } = await supabase.from('attendance').select('*').eq('user_id', user.id).order('date', { ascending: false })
    setRecords(data || [])
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const { error } = await supabase.from('attendance').insert([{ ...form, user_id: user.id }])
    if (!error) {
      setForm({ date: new Date().toISOString().split('T')[0], status: 'present', notes: '' })
      setShowForm(false)
      loadData()
    } else {
      alert('Attendance for this date already exists.')
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this record?')) return
    await supabase.from('attendance').delete().eq('id', id)
    loadData()
  }

  const present = records.filter(r => r.status === 'present').length
  const absent = records.filter(r => r.status === 'absent').length
  const late = records.filter(r => r.status === 'late').length
  const total = records.length
  const pct = total ? Math.round((present / total) * 100) : 0

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>

  return (
    <div className="dashboard-page student-page">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header"><svg className="brand-logo-sm" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" rx="6" fill="#0d9488"/><path d="M10 22L16 10L22 22H10Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/><circle cx="16" cy="17" r="2.5" fill="white"/></svg><span className="sidebar-title">Student Portal</span></div>
        <nav className="sidebar-nav">
          <Link to="/dashboard"><button>📊 Dashboard</button></Link>
          <Link to="/projects"><button>📁 Projects</button></Link>
          <Link to="/assignments"><button>📝 Assignments</button></Link>
          <button className="active">📅 Attendance</button>
          <Link to="/leaves"><button>🏥 Leaves</button></Link>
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
          <h1 className="dashboard-title">Attendance Record</h1>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : '+ Mark Attendance'}</button>
        </div>

        <div className="stats-grid mini">
          <div className="stat-box green"><div className="stat-box-value">{present}</div><div className="stat-box-label">Present</div></div>
          <div className="stat-box red"><div className="stat-box-value">{absent}</div><div className="stat-box-label">Absent</div></div>
          <div className="stat-box orange"><div className="stat-box-value">{late}</div><div className="stat-box-label">Late</div></div>
          <div className="stat-box blue"><div className="stat-box-value">{pct}%</div><div className="stat-box-label">Rate</div></div>
        </div>

        {showForm && (
          <form className="dashboard-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group"><label>Date</label><input type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required /></div>
              <div className="form-group"><label>Status</label>
                <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                  <option value="present">Present</option>
                  <option value="absent">Absent</option>
                  <option value="late">Late</option>
                </select>
              </div>
            </div>
            <div className="form-group"><label>Notes</label><input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} placeholder="Optional note" /></div>
            <button type="submit" className="btn btn-primary">Save Attendance</button>
          </form>
        )}

        <div className="data-table-wrapper">
          <table className="data-table">
            <thead><tr><th>Date</th><th>Status</th><th>Notes</th><th>Action</th></tr></thead>
            <tbody>
              {records.map(r => (
                <tr key={r.id}>
                  <td>{new Date(r.date).toLocaleDateString()}</td>
                  <td><span className={`badge badge-${r.status}`}>{r.status}</span></td>
                  <td>{r.notes || '-'}</td>
                  <td><button className="btn-sm btn-danger" onClick={() => handleDelete(r.id)}>Delete</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          {records.length === 0 && <p className="empty-state">No attendance records yet.</p>}
        </div>
      </main>
    </div>
  )
}

export default AttendancePage
