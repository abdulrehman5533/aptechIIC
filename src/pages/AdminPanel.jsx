import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function AdminPanel() {
  const { profile } = useAuth()
  const [stats, setStats] = useState({
    totalStudents: 0,
    pending: 0,
    approved: 0,
    rejected: 0,
    totalProjects: 0,
    totalContacts: 0,
  })
  const [students, setStudents] = useState([])
  const [contacts, setContacts] = useState([])
  const [projects, setProjects] = useState([])
  const [allLeaves, setAllLeaves] = useState([])
  const [allFees, setAllFees] = useState([])
  const [activeTab, setActiveTab] = useState('overview')
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [actionError, setActionError] = useState('')
  const [actionSuccess, setActionSuccess] = useState('')

  useEffect(() => {
    loadData()
  }, [])

  async function loadData() {
    setLoading(true)
    const { data: allProfiles } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .order('created_at', { ascending: false })

    const { data: allProjects } = await supabase
      .from('projects')
      .select('*')

    const { data: allContacts } = await supabase
      .from('contacts')
      .select('*')
      .order('created_at', { ascending: false })

    const { data: allLeaveData } = await supabase
      .from('leaves')
      .select('*, profiles:leaves_user_id_fkey(full_name, email)')
      .order('created_at', { ascending: false })

    const { data: allFeeData } = await supabase
      .from('fees')
      .select('*')
      .order('created_at', { ascending: false })

    const studentsList = allProfiles || []
    setStudents(studentsList)
    setProjects(allProjects || [])
    setContacts(allContacts || [])
    setAllLeaves(allLeaveData || [])
    setAllFees(allFeeData || [])
    setStats({
      totalStudents: studentsList.length,
      pending: studentsList.filter(s => s.status === 'pending').length,
      approved: studentsList.filter(s => s.status === 'approved').length,
      rejected: studentsList.filter(s => s.status === 'rejected').length,
      totalProjects: (allProjects || []).length,
      totalContacts: (allContacts || []).length,
    })
    setLoading(false)
  }

  function clearMessages() {
    setActionError('')
    setActionSuccess('')
  }

  async function updateStudentStatus(id, status) {
    clearMessages()
    const { error } = await supabase
      .from('profiles')
      .update({ status })
      .eq('id', id)
    if (error) {
      setActionError(`Failed to update status: ${error.message}`)
    } else {
      setActionSuccess(`Student ${status === 'approved' ? 'approved' : status === 'rejected' ? 'rejected' : 'set to pending'} successfully!`)
      loadData()
    }
  }

  async function markContactRead(id) {
    const { error } = await supabase
      .from('contacts')
      .update({ is_read: true })
      .eq('id', id)
    if (!error) loadData()
  }

  async function updateLeaveStatus(id, status) {
    clearMessages()
    const { error } = await supabase
      .from('leaves')
      .update({ status })
      .eq('id', id)
    if (error) {
      setActionError(`Failed to update leave: ${error.message}`)
    } else {
      setActionSuccess(`Leave ${status} successfully!`)
      loadData()
    }
  }

  async function updateFeeStatus(id, status) {
    clearMessages()
    const updates = { status }
    if (status === 'paid') updates.paid_at = new Date().toISOString()
    const { error } = await supabase
      .from('fees')
      .update(updates)
      .eq('id', id)
    if (error) {
      setActionError(`Failed to update fee: ${error.message}`)
    } else {
      setActionSuccess('Fee marked as paid!')
      loadData()
    }
  }

  const filteredStudents = students.filter(s =>
    (s.full_name || s.email).toLowerCase().includes(search.toLowerCase())
  )

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>

  return (
    <div className="dashboard-page admin-page">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <svg className="brand-logo-sm" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="6" fill="#0d9488"/>
            <path d="M10 22L16 10L22 22H10Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
            <circle cx="16" cy="17" r="2.5" fill="white"/>
          </svg>
          <span className="sidebar-title">Admin Panel</span>
        </div>
        <nav className="sidebar-nav">
          <button className={activeTab === 'overview' ? 'active' : ''} onClick={() => { setActiveTab('overview'); clearMessages() }}>
            📊 Dashboard Overview
          </button>
          <button className={activeTab === 'approvals' ? 'active' : ''} onClick={() => { setActiveTab('approvals'); clearMessages() }}>
            🛎️ Pending Approvals {stats.pending > 0 && <span className="badge-count">{stats.pending}</span>}
          </button>
          <button className={activeTab === 'students' ? 'active' : ''} onClick={() => { setActiveTab('students'); clearMessages() }}>
            👥 Student Management
          </button>
          <button className={activeTab === 'contacts' ? 'active' : ''} onClick={() => { setActiveTab('contacts'); clearMessages() }}>
            📧 Contact Messages
          </button>
          <button className={activeTab === 'projects' ? 'active' : ''} onClick={() => { setActiveTab('projects'); clearMessages() }}>
            📁 All Projects
          </button>
          <button className={activeTab === 'fees' ? 'active' : ''} onClick={() => { setActiveTab('fees'); clearMessages() }}>
            💰 Fee Management
          </button>
          <button className={activeTab === 'announcements' ? 'active' : ''} onClick={() => { setActiveTab('announcements'); clearMessages() }}>
            📢 Announcements
          </button>
          <button className={activeTab === 'resources' ? 'active' : ''} onClick={() => { setActiveTab('resources'); clearMessages() }}>
            📚 Resources
          </button>
          <button className={activeTab === 'timetable' ? 'active' : ''} onClick={() => { setActiveTab('timetable'); clearMessages() }}>
            🗓️ Timetable
          </button>
          <button className={activeTab === 'leaves' ? 'active' : ''} onClick={() => { setActiveTab('leaves'); clearMessages() }}>
            🏥 Leave Requests
          </button>
        </nav>
      </aside>

      <main className="dashboard-main">
        {actionError && <div className="toast toast-error">❌ {actionError}</div>}
        {actionSuccess && <div className="toast toast-success">✅ {actionSuccess}</div>}

        {activeTab === 'overview' && (
          <>
            <h1 className="dashboard-title">Dashboard Overview</h1>
            <div className="stats-grid">
              <div className="stat-box students"><div className="stat-box-icon">👥</div><div className="stat-box-value">{stats.totalStudents}</div><div className="stat-box-label">Total Students</div></div>
              <div className="stat-box pending"><div className="stat-box-icon">⏳</div><div className="stat-box-value">{stats.pending}</div><div className="stat-box-label">Pending Approval</div></div>
              <div className="stat-box approved"><div className="stat-box-icon">✅</div><div className="stat-box-value">{stats.approved}</div><div className="stat-box-label">Approved</div></div>
              <div className="stat-box projects"><div className="stat-box-icon">📁</div><div className="stat-box-value">{stats.totalProjects}</div><div className="stat-box-label">Total Projects</div></div>
              <div className="stat-box contacts"><div className="stat-box-icon">📧</div><div className="stat-box-value">{stats.totalContacts}</div><div className="stat-box-label">Contact Messages</div></div>
              <div className="stat-box rejected"><div className="stat-box-icon">❌</div><div className="stat-box-value">{stats.rejected}</div><div className="stat-box-label">Rejected</div></div>
            </div>

            <h2 className="section-title">Recent Students</h2>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Status</th><th>Date</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {students.slice(0, 5).map(s => (
                    <tr key={s.id}>
                      <td>{s.full_name || '-'}</td>
                      <td>{s.email}</td>
                      <td><span className={`badge badge-${s.status}`}>{s.status}</span></td>
                      <td>{new Date(s.created_at).toLocaleDateString()}</td>
                      <td className="table-actions">
                        {s.status === 'pending' && (
                          <>
                            <button className="btn-sm btn-approve" onClick={() => updateStudentStatus(s.id, 'approved')}>Approve</button>
                            <button className="btn-sm btn-reject" onClick={() => updateStudentStatus(s.id, 'rejected')}>Reject</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'approvals' && (
          <>
            <h1 className="dashboard-title">Pending Approvals</h1>
            {students.filter(s => s.status === 'pending').length === 0 ? (
              <div className="empty-approvals">
                <div className="empty-approvals-icon">✅</div>
                <h2>All Caught Up!</h2>
                <p>There are no pending approval requests at the moment.</p>
              </div>
            ) : (
              <>
                <p className="section-desc">{students.filter(s => s.status === 'pending').length} student(s) waiting for approval</p>
                <div className="approvals-grid">
                  {students.filter(s => s.status === 'pending').map(s => (
                    <div key={s.id} className="approval-card">
                      <div className="approval-avatar">{s.full_name ? s.full_name.charAt(0).toUpperCase() : '?'}</div>
                      <div className="approval-info">
                        <h3>{s.full_name || 'Unknown'}</h3>
                        <p className="approval-email">{s.email}</p>
                        <p className="approval-date">Registered: {new Date(s.created_at).toLocaleDateString()}</p>
                      </div>
                      <div className="approval-actions">
                        <button className="btn-sm btn-approve" onClick={() => updateStudentStatus(s.id, 'approved')}>✅ Approve</button>
                        <button className="btn-sm btn-reject" onClick={() => updateStudentStatus(s.id, 'rejected')}>❌ Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}

        {activeTab === 'students' && (
          <>
            <h1 className="dashboard-title">Student Management</h1>
            <div className="search-bar">
              <input
                type="text"
                placeholder="Search students by name or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Name</th><th>Email</th><th>Roll #</th><th>Batch</th><th>Status</th><th>Registered</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {filteredStudents.map(s => (
                    <tr key={s.id}>
                      <td>{s.full_name || '-'}</td>
                      <td>{s.email}</td>
                      <td>{s.roll_number || '-'}</td>
                      <td>{s.batch_id || '-'}</td>
                      <td><span className={`badge badge-${s.status}`}>{s.status}</span></td>
                      <td>{new Date(s.created_at).toLocaleDateString()}</td>
                      <td className="table-actions">
                        {s.status !== 'approved' && <button className="btn-sm btn-approve" onClick={() => updateStudentStatus(s.id, 'approved')}>Approve</button>}
                        {s.status !== 'rejected' && <button className="btn-sm btn-reject" onClick={() => updateStudentStatus(s.id, 'rejected')}>Reject</button>}
                        {s.status !== 'pending' && <button className="btn-sm btn-pending" onClick={() => updateStudentStatus(s.id, 'pending')}>Pending</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}

        {activeTab === 'contacts' && (
          <>
            <h1 className="dashboard-title">Contact Messages</h1>
            <div className="cards-grid">
              {contacts.map(c => (
                <div key={c.id} className={`info-card msg-card ${c.is_read ? 'read' : 'unread'}`}>
                  <div className="msg-header">
                    <h4>{c.name}</h4>
                    <span className="msg-date">{new Date(c.created_at).toLocaleString()}</span>
                  </div>
                  <p className="msg-subject">Subject: {c.subject || 'N/A'}</p>
                  <p className="msg-body">{c.message}</p>
                  <div className="msg-meta">
                    <span>📧 {c.email}</span>
                    {c.phone && <span>📞 {c.phone}</span>}
                  </div>
                  {!c.is_read && (
                    <button className="btn-sm" onClick={() => markContactRead(c.id)}>Mark as Read</button>
                  )}
                </div>
              ))}
              {contacts.length === 0 && <p className="empty-state">No contact messages yet.</p>}
            </div>
          </>
        )}

        {activeTab === 'projects' && (
          <>
            <h1 className="dashboard-title">All Projects</h1>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead>
                  <tr><th>Title</th><th>Technology</th><th>Status</th><th>Marks</th><th>Submitted</th></tr>
                </thead>
                <tbody>
                  {projects.map(p => (
                    <tr key={p.id}>
                      <td>{p.title}</td>
                      <td>{p.technology || '-'}</td>
                      <td><span className={`badge badge-${p.status}`}>{p.status}</span></td>
                      <td>{p.marks}/{p.max_marks}</td>
                      <td>{new Date(p.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {projects.length === 0 && <p className="empty-state">No projects yet.</p>}
            </div>
          </>
        )}

        {activeTab === 'fees' && (
          <>
            <h1 className="dashboard-title">Fee Management</h1>
            <div className="stats-grid mini">
              <div className="stat-box green"><div className="stat-box-value">Rs. {allFees.filter(f => f.status === 'paid').reduce((s, f) => s + Number(f.amount), 0).toLocaleString()}</div><div className="stat-box-label">Total Collected</div></div>
              <div className="stat-box orange"><div className="stat-box-value">Rs. {allFees.filter(f => f.status === 'pending').reduce((s, f) => s + Number(f.amount), 0).toLocaleString()}</div><div className="stat-box-label">Pending</div></div>
              <div className="stat-box blue"><div className="stat-box-value">{allFees.length}</div><div className="stat-box-label">Total Records</div></div>
            </div>
            <div className="admin-action-bar">
              <Link to="/fees" className="btn btn-primary btn-sm">+ Add Fee (via Fees Page)</Link>
            </div>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead><tr><th>Title</th><th>Type</th><th>Amount</th><th>Due Date</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {allFees.map(f => (
                    <tr key={f.id}>
                      <td>{f.title}</td>
                      <td>{f.type}</td>
                      <td>Rs. {Number(f.amount).toLocaleString()}</td>
                      <td>{new Date(f.due_date).toLocaleDateString()}</td>
                      <td><span className={`badge badge-${f.status === 'paid' ? 'approved' : 'pending'}`}>{f.status}</span></td>
                      <td className="table-actions">
                        {f.status === 'pending' && <button className="btn-sm btn-approve" onClick={() => updateFeeStatus(f.id, 'paid')}>Mark Paid</button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {allFees.length === 0 && <p className="empty-state">No fee records.</p>}
            </div>
          </>
        )}

        {activeTab === 'announcements' && (
          <>
            <h1 className="dashboard-title">Manage Announcements</h1>
            <div className="admin-action-bar">
              <Link to="/announcements" className="btn btn-primary btn-sm">+ Create Announcement</Link>
            </div>
            <p className="section-desc">Create and manage announcements visible to all students</p>
          </>
        )}

        {activeTab === 'resources' && (
          <>
            <h1 className="dashboard-title">Manage Resources</h1>
            <div className="admin-action-bar">
              <Link to="/resources" className="btn btn-primary btn-sm">+ Add Resource</Link>
            </div>
            <p className="section-desc">Upload and manage study materials for students</p>
          </>
        )}

        {activeTab === 'timetable' && (
          <>
            <h1 className="dashboard-title">Manage Timetable</h1>
            <div className="admin-action-bar">
              <Link to="/timetable" className="btn btn-primary btn-sm">+ Add Class Schedule</Link>
            </div>
            <p className="section-desc">Create and manage weekly class schedules</p>
          </>
        )}

        {activeTab === 'leaves' && (
          <>
            <h1 className="dashboard-title">Leave Requests</h1>
            <div className="stats-grid mini">
              <div className="stat-box orange"><div className="stat-box-value">{allLeaves.filter(l => l.status === 'pending').length}</div><div className="stat-box-label">Pending</div></div>
              <div className="stat-box green"><div className="stat-box-value">{allLeaves.filter(l => l.status === 'approved').length}</div><div className="stat-box-label">Approved</div></div>
              <div className="stat-box red"><div className="stat-box-value">{allLeaves.filter(l => l.status === 'rejected').length}</div><div className="stat-box-label">Rejected</div></div>
            </div>
            <div className="data-table-wrapper">
              <table className="data-table">
                <thead><tr><th>Student</th><th>Type</th><th>Dates</th><th>Reason</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>
                  {allLeaves.map(l => (
                    <tr key={l.id}>
                      <td>{l.profiles?.full_name || l.profiles?.email || '-'}</td>
                      <td>{l.type}</td>
                      <td>{new Date(l.start_date).toLocaleDateString()} - {new Date(l.end_date).toLocaleDateString()}</td>
                      <td>{l.reason || '-'}</td>
                      <td><span className={`badge badge-${l.status}`}>{l.status}</span></td>
                      <td className="table-actions">
                        {l.status === 'pending' && (
                          <>
                            <button className="btn-sm btn-approve" onClick={() => updateLeaveStatus(l.id, 'approved')}>Approve</button>
                            <button className="btn-sm btn-reject" onClick={() => updateLeaveStatus(l.id, 'rejected')}>Reject</button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {allLeaves.length === 0 && <p className="empty-state">No leave requests.</p>}
            </div>
          </>
        )}
      </main>
    </div>
  )
}

export default AdminPanel
