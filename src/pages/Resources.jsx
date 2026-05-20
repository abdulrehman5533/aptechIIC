import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function Resources() {
  const { user, isAdmin } = useAuth()
  const [resources, setResources] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ title: '', description: '', type: 'document', category: 'general', url: '' })

  useEffect(() => { loadResources() }, [])

  async function loadResources() {
    const { data } = await supabase
      .from('resources')
      .select('*')
      .order('created_at', { ascending: false })
    setResources(data || [])
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    await supabase.from('resources').insert([{ ...form, uploaded_by: user.id }])
    setForm({ title: '', description: '', type: 'document', category: 'general', url: '' })
    setShowForm(false)
    loadResources()
  }

  async function deleteResource(id) {
    if (!confirm('Delete this resource?')) return
    await supabase.from('resources').delete().eq('id', id)
    loadResources()
  }

  const typeIcons = {
    document: '📄', video: '🎬', link: '🔗', book: '📚', code: '💻', slides: '📊', other: '📎'
  }
  const categoryLabels = {
    general: 'General', programming: 'Programming', design: 'Design', data: 'Data & AI', cloud: 'Cloud', career: 'Career'
  }

  const filtered = resources
    .filter(r => filter === 'all' || r.category === filter)
    .filter(r => search === '' || r.title.toLowerCase().includes(search.toLowerCase()))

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
          <button className="active">📚 Resources</button>
          <Link to="/profile"><button>👤 My Profile</button></Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Study Resources</h1>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Add Resource'}
            </button>
          )}
        </div>

        <div className="resource-filters">
          <div className="search-bar" style={{ flex: 1, maxWidth: '400px' }}>
            <input
              type="text"
              placeholder="Search resources..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="filter-tabs">
            {Object.entries(categoryLabels).map(([key, label]) => (
              <button
                key={key}
                className={`filter-tab ${filter === key ? 'active' : ''}`}
                onClick={() => setFilter(key)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {isAdmin && showForm && (
          <form className="dashboard-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Resource Title</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                  <option value="document">Document</option>
                  <option value="video">Video</option>
                  <option value="link">Link</option>
                  <option value="book">Book</option>
                  <option value="code">Code</option>
                  <option value="slides">Slides</option>
                  <option value="other">Other</option>
                </select>
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  {Object.entries(categoryLabels).map(([k, l]) => (
                    <option key={k} value={k}>{l}</option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} />
            </div>
            <div className="form-group">
              <label>URL / Link</label>
              <input value={form.url} onChange={e => setForm({...form, url: e.target.value})} placeholder="https://..." required />
            </div>
            <button type="submit" className="btn btn-primary">Add Resource</button>
          </form>
        )}

        <div className="resources-grid">
          {filtered.map(r => (
            <div key={r.id} className="resource-card">
              <div className="resource-icon">{typeIcons[r.type] || '📎'}</div>
              <div className="resource-info">
                <h4>{r.title}</h4>
                <p>{r.description}</p>
                <div className="resource-meta">
                  <span className="resource-type-badge">{r.type}</span>
                  <span className="resource-category-badge">{categoryLabels[r.category] || r.category}</span>
                </div>
              </div>
              <div className="resource-actions">
                <a href={r.url} target="_blank" rel="noopener noreferrer" className="btn btn-primary btn-sm">
                  Open Link
                </a>
                {isAdmin && (
                  <button className="btn-sm btn-danger" onClick={() => deleteResource(r.id)}>Delete</button>
                )}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">📚</div>
              <p>No resources found</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default Resources
