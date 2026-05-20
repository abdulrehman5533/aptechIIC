import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function Leaderboard() {
  const { user, profile } = useAuth()
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [timeframe, setTimeframe] = useState('all')

  useEffect(() => { loadLeaderboard() }, [])

  async function loadLeaderboard() {
    const { data: profiles } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .eq('status', 'approved')

    const studentsData = profiles || []

    // Load data for each student
    for (let s of studentsData) {
      const [p, a, att, m] = await Promise.all([
        supabase.from('projects').select('*').eq('user_id', s.id),
        supabase.from('assignments').select('*').eq('user_id', s.id),
        supabase.from('attendance').select('*').eq('user_id', s.id),
        supabase.from('marks').select('*').eq('user_id', s.id),
      ])

      const projects = p.data || []
      const assignments = a.data || []
      const attendance = att.data || []
      const marks = m.data || []

      // Calculate XP (gamification)
      let xp = 0
      xp += projects.filter(p => p.status === 'approved').length * 50
      xp += projects.filter(p => p.status === 'submitted').length * 20
      xp += assignments.filter(a => a.status === 'submitted' || a.status === 'approved').length * 15
      xp += attendance.filter(a => a.status === 'present').length * 5
      xp += attendance.filter(a => a.status === 'late').length * 2

      const allMarks = [...marks, ...projects, ...assignments]
      const totalMarks = allMarks.reduce((sum, m) => sum + (m.marks || 0), 0)
      const maxMarks = allMarks.reduce((sum, m) => sum + (m.max_marks || 100), 0)
      const avgScore = maxMarks > 0 ? Math.round((totalMarks / maxMarks) * 100) : 0

      const totalAtt = attendance.length
      const presentAtt = attendance.filter(a => a.status === 'present').length
      const attRate = totalAtt > 0 ? Math.round((presentAtt / totalAtt) * 100) : 0

      s.xp = xp
      s.avgScore = avgScore
      s.attRate = attRate
      s.projectCount = projects.filter(p => p.status === 'approved').length
      s.level = Math.floor(xp / 100) + 1
      s.badges = getBadges(xp, avgScore, attRate, projects.filter(p => p.status === 'approved').length)
    }

    studentsData.sort((a, b) => b.xp - a.xp)
    setStudents(studentsData)
    setLoading(false)
  }

  function getBadges(xp, score, att, projects) {
    const badges = []
    if (xp >= 500) badges.push({ icon: '👑', name: 'Champion' })
    else if (xp >= 300) badges.push({ icon: '⭐', name: 'Rising Star' })
    else if (xp >= 100) badges.push({ icon: '🌱', name: 'Beginner' })
    if (score >= 90) badges.push({ icon: '🎯', name: 'Ace' })
    if (att >= 95) badges.push({ icon: '🏅', name: 'Perfect Attendance' })
    if (projects >= 5) badges.push({ icon: '💻', name: 'Project Master' })
    if (score >= 80 && att >= 80) badges.push({ icon: '🔥', name: 'On Fire' })
    return badges
  }

  function getRankIcon(index) {
    if (index === 0) return '🥇'
    if (index === 1) return '🥈'
    if (index === 2) return '🥉'
    return `#${index + 1}`
  }

  const myRank = students.findIndex(s => s.id === user?.id) + 1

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
          <button className="active">🏆 Leaderboard</button>
          <Link to="/profile"><button>👤 My Profile</button></Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Leaderboard</h1>
          {myRank > 0 && <div className="my-rank-badge">Your Rank: #{myRank}</div>}
        </div>

        {/* Top 3 Podium */}
        {students.length >= 3 && (
          <div className="podium">
            <div className="podium-item second">
              <div className="podium-avatar">{students[1].full_name?.charAt(0) || '?'}</div>
              <div className="podium-name">{students[1].full_name || 'Student'}</div>
              <div className="podium-xp">{students[1].xp} XP</div>
              <div className="podium-rank">🥈</div>
              <div className="podium-level">Level {students[1].level}</div>
              <div className="podium-bar silver"></div>
            </div>
            <div className="podium-item first">
              <div className="podium-avatar gold">{students[0].full_name?.charAt(0) || '?'}</div>
              <div className="podium-name">{students[0].full_name || 'Student'}</div>
              <div className="podium-xp">{students[0].xp} XP</div>
              <div className="podium-rank">🥇</div>
              <div className="podium-level">Level {students[0].level}</div>
              <div className="podium-bar gold"></div>
            </div>
            <div className="podium-item third">
              <div className="podium-avatar">{students[2].full_name?.charAt(0) || '?'}</div>
              <div className="podium-name">{students[2].full_name || 'Student'}</div>
              <div className="podium-xp">{students[2].xp} XP</div>
              <div className="podium-rank">🥉</div>
              <div className="podium-level">Level {students[2].level}</div>
              <div className="podium-bar bronze"></div>
            </div>
          </div>
        )}

        {/* Full Leaderboard */}
        <div className="data-table-wrapper">
          <table className="data-table leaderboard-table">
            <thead>
              <tr>
                <th>Rank</th>
                <th>Student</th>
                <th>Level</th>
                <th>XP</th>
                <th>Score</th>
                <th>Attendance</th>
                <th>Badges</th>
              </tr>
            </thead>
            <tbody>
              {students.map((s, i) => (
                <tr key={s.id} className={s.id === user?.id ? 'highlight-row' : ''}>
                  <td className="rank-cell">{getRankIcon(i)}</td>
                  <td>
                    <div className="student-cell">
                      <div className="student-avatar">{s.full_name?.charAt(0) || '?'}</div>
                      <div>
                        <div className="student-name">{s.full_name || s.email}</div>
                        <div className="student-email">{s.email}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div className="level-badge">Lvl {s.level}</div>
                    <div className="xp-progress">
                      <div className="xp-bar" style={{ width: `${(s.xp % 100)}%` }}></div>
                    </div>
                  </td>
                  <td><strong>{s.xp}</strong></td>
                  <td>
                    <span className={`score-badge ${s.avgScore >= 70 ? 'good' : s.avgScore >= 50 ? 'avg' : 'bad'}`}>
                      {s.avgScore}%
                    </span>
                  </td>
                  <td>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${s.attRate}%` }}></div>
                      <span>{s.attRate}%</span>
                    </div>
                  </td>
                  <td>
                    <div className="badges-row">
                      {s.badges.map((b, bi) => (
                        <span key={bi} className="badge-item" title={b.name}>{b.icon}</span>
                      ))}
                      {s.badges.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>—</span>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  )
}

export default Leaderboard
