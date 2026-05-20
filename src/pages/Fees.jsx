import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function Fees() {
  const { user, profile, isAdmin } = useAuth()
  const [fees, setFees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({
    title: '', amount: '', type: 'tuition', due_date: '', description: '', status: 'pending', user_id: ''
  })
  const [allStudents, setAllStudents] = useState([])

  useEffect(() => { loadData() }, [user])

  async function loadData() {
    if (!user) return
    
    if (isAdmin) {
      const { data: students } = await supabase.from('profiles').select('*').eq('role', 'student').eq('status', 'approved')
      setAllStudents(students || [])
      const { data } = await supabase.from('fees').select('*').order('created_at', { ascending: false })
      setFees(data || [])
    } else {
      const { data } = await supabase.from('fees').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
      setFees(data || [])
    }
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    await supabase.from('fees').insert([form])
    setForm({ title: '', amount: '', type: 'tuition', due_date: '', description: '', status: 'pending', user_id: '' })
    setShowForm(false)
    loadData()
  }

  async function markPaid(id) {
    await supabase.from('fees').update({ status: 'paid', paid_at: new Date().toISOString() }).eq('id', id)
    loadData()
  }

  async function deleteFee(id) {
    if (!confirm('Delete this fee record?')) return
    await supabase.from('fees').delete().eq('id', id)
    loadData()
  }

  const totalDue = fees.filter(f => f.status === 'pending').reduce((s, f) => s + Number(f.amount), 0)
  const totalPaid = fees.filter(f => f.status === 'paid').reduce((s, f) => s + Number(f.amount), 0)
  const overdue = fees.filter(f => f.status === 'pending' && new Date(f.due_date) < new Date())

  const typeIcons = { tuition: '🎓', lab: '🔬', exam: '📝', library: '📚', miscellaneous: '📋' }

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
          <button className="active">💰 Fees</button>
          <Link to="/profile"><button>👤 My Profile</button></Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Fee Management</h1>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Add Fee'}
            </button>
          )}
        </div>

        <div className="stats-grid">
          <div className="stat-box green">
            <div className="stat-box-icon">✅</div>
            <div className="stat-box-value">Rs. {totalPaid.toLocaleString()}</div>
            <div className="stat-box-label">Total Paid</div>
          </div>
          <div className="stat-box orange">
            <div className="stat-box-icon">⏳</div>
            <div className="stat-box-value">Rs. {totalDue.toLocaleString()}</div>
            <div className="stat-box-label">Pending</div>
          </div>
          <div className="stat-box red">
            <div className="stat-box-icon">⚠️</div>
            <div className="stat-box-value">{overdue.length}</div>
            <div className="stat-box-label">Overdue</div>
          </div>
          <div className="stat-box blue">
            <div className="stat-box-icon">💰</div>
            <div className="stat-box-value">{fees.length}</div>
            <div className="stat-box-label">Total Records</div>
          </div>
        </div>

        {isAdmin && showForm && (
          <form className="dashboard-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Student</label>
                <select value={form.user_id} onChange={e => setForm({...form, user_id: e.target.value})} required>
                  <option value="">Select student</option>
                  {allStudents.map(s => (
                    <option key={s.id} value={s.id}>{s.full_name || s.email}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Title</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Amount (Rs.)</label>
                <input type="number" value={form.amount} onChange={e => setForm({...form, amount: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                  <option value="tuition">Tuition Fee</option>
                  <option value="lab">Lab Fee</option>
                  <option value="exam">Exam Fee</option>
                  <option value="library">Library Fee</option>
                  <option value="miscellaneous">Miscellaneous</option>
                </select>
              </div>
              <div className="form-group">
                <label>Due Date</label>
                <input type="date" value={form.due_date} onChange={e => setForm({...form, due_date: e.target.value})} required />
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={2} />
            </div>
            <button type="submit" className="btn btn-primary">Add Fee</button>
          </form>
        )}

        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Type</th>
                <th>Amount</th>
                <th>Due Date</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {fees.map(f => (
                <tr key={f.id} className={f.status === 'pending' && new Date(f.due_date) < new Date() ? 'overdue-row' : ''}>
                  <td>
                    <strong>{f.title}</strong>
                    {f.description && <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{f.description}</div>}
                  </td>
                  <td>{typeIcons[f.type] || '💰'} {f.type}</td>
                  <td><strong>Rs. {Number(f.amount).toLocaleString()}</strong></td>
                  <td>{new Date(f.due_date).toLocaleDateString()}</td>
                  <td>
                    <span className={`badge badge-${f.status === 'paid' ? 'approved' : f.status === 'pending' && new Date(f.due_date) < new Date() ? 'absent' : 'pending'}`}>
                      {f.status === 'paid' ? 'Paid' : f.status === 'pending' && new Date(f.due_date) < new Date() ? 'Overdue' : 'Pending'}
                    </span>
                  </td>
                  <td className="table-actions">
                    {f.status === 'pending' && (
                      <button className="btn-sm btn-approve" onClick={() => markPaid(f.id)}>Mark Paid</button>
                    )}
                    {isAdmin && (
                      <button className="btn-sm btn-danger" onClick={() => deleteFee(f.id)}>Delete</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {fees.length === 0 && <p className="empty-state">No fee records found.</p>}
        </div>
      </main>
    </div>
  )
}

export default Fees
