import { useEffect, useState } from 'react'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function Projects() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', technology: '', submission_url: '' })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadProjects()
  }, [user])

  async function loadProjects() {
    if (!user) return
    const { data } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
    setProjects(data || [])
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const { error } = await supabase
      .from('projects')
      .insert([{ ...form, user_id: user.id }])
    if (!error) {
      setForm({ title: '', description: '', technology: '', submission_url: '' })
      setShowForm(false)
      loadProjects()
    }
  }

  async function handleDelete(id) {
    if (!confirm('Delete this project?')) return
    await supabase.from('projects').delete().eq('id', id)
    loadProjects()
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
          <button className="active">📁 Projects</button>
          <Link to="/assignments"><button>📝 Assignments</button></Link>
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
          <h1 className="dashboard-title">My Projects</h1>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ New Project'}
          </button>
        </div>

        {showForm && (
          <form className="dashboard-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Project Title</label>
                <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} required />
              </div>
              <div className="form-group">
                <label>Technology</label>
                <input value={form.technology} onChange={e => setForm({ ...form, technology: e.target.value })} placeholder="e.g. React, Python" />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={3} required />
            </div>
            <div className="form-group">
              <label>Submission URL</label>
              <input value={form.submission_url} onChange={e => setForm({ ...form, submission_url: e.target.value })} placeholder="GitHub / Live link" />
            </div>
            <button type="submit" className="btn btn-primary">Submit Project</button>
          </form>
        )}

        <div className="cards-grid">
          {projects.map(p => (
            <div key={p.id} className={`data-card ${p.status}`}>
              <div className="data-card-header">
                <h3>{p.title}</h3>
                <span className={`badge badge-${p.status}`}>{p.status}</span>
              </div>
              <p className="data-card-desc">{p.description}</p>
              {p.technology && <div className="data-card-tag">{p.technology}</div>}
              {p.submission_url && <a href={p.submission_url} target="_blank" rel="noopener noreferrer" className="data-card-link">View Submission →</a>}
              <div className="data-card-footer">
                <span>Marks: <strong>{p.marks}/{p.max_marks}</strong></span>
                <span>{new Date(p.created_at).toLocaleDateString()}</span>
              </div>
              {p.feedback && <div className="data-card-feedback">💬 {p.feedback}</div>}
              <button className="btn-sm btn-danger" onClick={() => handleDelete(p.id)}>Delete</button>
            </div>
          ))}
          {projects.length === 0 && <p className="empty-state">No projects submitted yet.</p>}
        </div>
      </main>
    </div>
  )
}

export default Projects
