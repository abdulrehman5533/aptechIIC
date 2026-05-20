import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function Assignments() {
  const { user } = useAuth()
  const [assignments, setAssignments] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', due_date: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadData() }, [user])

  async function loadData() {
    if (!user) return
    const { data } = await supabase.from('assignments').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    setAssignments(data || [])
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    await supabase.from('assignments').insert([{ ...form, user_id: user.id }])
    setForm({ title: '', description: '', due_date: '' })
    setShowForm(false)
    loadData()
  }

  async function markSubmitted(id) {
    await supabase.from('assignments').update({ status: 'submitted', submitted_at: new Date().toISOString() }).eq('id', id)
    loadData()
  }

  async function handleDelete(id) {
    if (!confirm('Delete?')) return
    await supabase.from('assignments').delete().eq('id', id)
    loadData()
  }

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>

  return (
    <div className="dashboard-page student-page">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header"><svg className="brand-logo-sm" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" rx="6" fill="#0d9488"/><path d="M10 22L16 10L22 22H10Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/><circle cx="16" cy="17" r="2.5" fill="white"/></svg><span className="sidebar-title">Student Portal</span></div>
        <nav className="sidebar-nav">
          <Link to="/dashboard"><button>📊 Dashboard</button></Link>
          <Link to="/projects"><button>📁 Projects</button></Link>
          <button className="active">📝 Assignments</button>
          <Link to="/attendance"><button>📅 Attendance</button></Link>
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
          <h1 className="dashboard-title">My Assignments</h1>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>{showForm ? 'Cancel' : '+ New Assignment'}</button>
        </div>
        {showForm && (
          <form className="dashboard-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group"><label>Title</label><input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required /></div>
              <div className="form-group"><label>Due Date</label><input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} /></div>
            </div>
            <div className="form-group"><label>Description</label><textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} required /></div>
            <button type="submit" className="btn btn-primary">Add Assignment</button>
          </form>
        )}
        <div className="cards-grid">
          {assignments.map(a => (
            <div key={a.id} className={`data-card ${a.status}`}>
              <div className="data-card-header"><h3>{a.title}</h3><span className={`badge badge-${a.status}`}>{a.status}</span></div>
              <p className="data-card-desc">{a.description}</p>
              <div className="data-card-footer">
                <span>Due: {a.due_date ? new Date(a.due_date).toLocaleDateString() : 'N/A'}</span>
                <span>Marks: <strong>{a.marks}/{a.max_marks}</strong></span>
              </div>
              {a.submitted_at && <div className="data-card-tag">Submitted: {new Date(a.submitted_at).toLocaleDateString()}</div>}
              {a.feedback && <div className="data-card-feedback">💬 {a.feedback}</div>}
              {a.status === 'pending' && <button className="btn-sm btn-primary" onClick={() => markSubmitted(a.id)}>Mark Submitted</button>}
              <button className="btn-sm btn-danger" onClick={() => handleDelete(a.id)}>Delete</button>
            </div>
          ))}
          {assignments.length === 0 && <p className="empty-state">No assignments recorded.</p>}
        </div>
      </main>
    </div>
  )
}

export default Assignments
