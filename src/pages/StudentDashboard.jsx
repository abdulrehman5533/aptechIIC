import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function StudentDashboard() {
  const { user, profile } = useAuth()
  const [allStudents, setAllStudents] = useState([])
  const [myProjects, setMyProjects] = useState([])
  const [myAssignments, setMyAssignments] = useState([])
  const [myAttendance, setMyAttendance] = useState([])
  const [myLeaves, setMyLeaves] = useState([])
  const [myMarks, setMyMarks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadData()
  }, [user])

  async function loadData() {
    if (!user) return
    setLoading(true)

    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .eq('status', 'approved')

    const { data: projects } = await supabase
      .from('projects')
      .select('*')
      .eq('user_id', user.id)

    const { data: assignments } = await supabase
      .from('assignments')
      .select('*')
      .eq('user_id', user.id)

    const { data: attendance } = await supabase
      .from('attendance')
      .select('*')
      .eq('user_id', user.id)

    const { data: leaves } = await supabase
      .from('leaves')
      .select('*')
      .eq('user_id', user.id)

    const { data: marks } = await supabase
      .from('marks')
      .select('*')
      .eq('user_id', user.id)

    setAllStudents(profiles || [])
    setMyProjects(projects || [])
    setMyAssignments(assignments || [])
    setMyAttendance(attendance || [])
    setMyLeaves(leaves || [])
    setMyMarks(marks || [])
    setLoading(false)
  }

  function calcAttendance(att) {
    const total = att.length
    const present = att.filter(a => a.status === 'present').length
    return total > 0 ? Math.round((present / total) * 100) : 0
  }

  function calcAvgMarks(list) {
    if (!list.length) return 0
    const total = list.reduce((sum, m) => sum + (m.marks || 0), 0)
    const max = list.reduce((sum, m) => sum + (m.max_marks || 100), 0)
    return max > 0 ? Math.round((total / max) * 100) : 0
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
          <button className="active">📊 Dashboard</button>
          <Link to="/projects"><button>📁 Projects</button></Link>
          <Link to="/assignments"><button>📝 Assignments</button></Link>
          <Link to="/attendance"><button>📅 Attendance</button></Link>
          <Link to="/leaves"><button>🏥 Leaves</button></Link>
          <Link to="/notifications"><button>🔔 Notifications</button></Link>
          <Link to="/announcements"><button>📢 Announcements</button></Link>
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
          <h1 className="dashboard-title">Dashboard</h1>
          <div className="user-chip">
            <div className="user-avatar">{profile?.full_name?.charAt(0) || 'S'}</div>
            <span>{profile?.full_name || profile?.email}</span>
          </div>
        </div>

        <div className="stats-grid">
          <div className="stat-box blue">
            <div className="stat-box-icon">📁</div>
            <div className="stat-box-value">{myProjects.length}</div>
            <div className="stat-box-label">Projects Submitted</div>
          </div>
          <div className="stat-box green">
            <div className="stat-box-icon">📝</div>
            <div className="stat-box-value">{myAssignments.filter(a => a.status === 'submitted' || a.status === 'approved').length}</div>
            <div className="stat-box-label">Assignments Done</div>
          </div>
          <div className="stat-box orange">
            <div className="stat-box-icon">📅</div>
            <div className="stat-box-value">{calcAttendance(myAttendance)}%</div>
            <div className="stat-box-label">Attendance</div>
          </div>
          <div className="stat-box purple">
            <div className="stat-box-icon">🏆</div>
            <div className="stat-box-value">{calcAvgMarks([...myMarks, ...myProjects, ...myAssignments])}%</div>
            <div className="stat-box-label">Avg Score</div>
          </div>
          <div className="stat-box red">
            <div className="stat-box-icon">🏥</div>
            <div className="stat-box-value">{myLeaves.filter(l => l.status === 'approved').length}</div>
            <div className="stat-box-label">Leaves Taken</div>
          </div>
          <div className="stat-box teal">
            <div className="stat-box-icon">📊</div>
            <div className="stat-box-value">{myAttendance.length}</div>
            <div className="stat-box-label">Total Classes</div>
          </div>
        </div>

        <h2 className="section-title">All Students Progress</h2>
        <p className="section-desc">View progress of all students in your batch</p>

        <div className="data-table-wrapper">
          <table className="data-table students-progress">
            <thead>
              <tr>
                <th>Student</th>
                <th>Projects</th>
                <th>Assignments</th>
                <th>Attendance</th>
                <th>Avg Marks</th>
                <th>Leaves</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {allStudents.map(s => (
                <tr key={s.id} className={s.id === user?.id ? 'highlight-row' : ''}>
                  <td>
                    <div className="student-cell">
                      <div className="student-avatar">{s.full_name?.charAt(0) || '?'}</div>
                      <div>
                        <div className="student-name">{s.full_name || s.email}</div>
                        <div className="student-email">{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>{myProjects.filter(p => p.user_id === s.id).length}</td>
                  <td>{myAssignments.filter(a => a.user_id === s.id).length}</td>
                  <td>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${calcAttendance(myAttendance)}%` }}></div>
                      <span>{calcAttendance(myAttendance)}%</span>
                    </div>
                  </td>
                  <td>
                    <span className={`score-badge ${calcAvgMarks([...myMarks, ...myProjects, ...myAssignments]) >= 70 ? 'good' : calcAvgMarks([...myMarks, ...myProjects, ...myAssignments]) >= 50 ? 'avg' : 'bad'}`}>
                      {calcAvgMarks([...myMarks, ...myProjects, ...myAssignments])}%
                    </span>
                  </td>
                  <td>{myLeaves.filter(l => l.user_id === s.id && l.status === 'approved').length}</td>
                  <td>
                    <span className={`badge badge-${s.status}`}>{s.status}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="quick-actions">
          <h2 className="section-title">Quick Actions</h2>
          <div className="action-cards">
            <Link to="/projects" className="action-card">
              <div className="action-icon">📁</div>
              <h4>Submit Project</h4>
              <p>Add a new project with details</p>
            </Link>
            <Link to="/assignments" className="action-card">
              <div className="action-icon">📝</div>
              <h4>New Assignment</h4>
              <p>Record your assignments</p>
            </Link>
            <Link to="/attendance" className="action-card">
              <div className="action-icon">📅</div>
              <h4>Mark Attendance</h4>
              <p>Log your daily attendance</p>
            </Link>
            <Link to="/leaves" className="action-card">
              <div className="action-icon">🏥</div>
              <h4>Apply Leave</h4>
              <p>Request sick or casual leave</p>
            </Link>
          </div>
        </div>
      </main>
    </div>
  )
}

export default StudentDashboard
