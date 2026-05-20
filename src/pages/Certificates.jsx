import { useEffect, useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function Certificates() {
  const { user, profile } = useAuth()
  const [myProjects, setMyProjects] = useState([])
  const [myAssignments, setMyAssignments] = useState([])
  const [myAttendance, setMyAttendance] = useState([])
  const [myMarks, setMyMarks] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedCert, setSelectedCert] = useState(null)
  const certRef = useRef(null)

  useEffect(() => { loadData() }, [user])

  async function loadData() {
    if (!user) return
    const [p, a, att, m] = await Promise.all([
      supabase.from('projects').select('*').eq('user_id', user.id),
      supabase.from('assignments').select('*').eq('user_id', user.id),
      supabase.from('attendance').select('*').eq('user_id', user.id),
      supabase.from('marks').select('*').eq('user_id', user.id),
    ])
    setMyProjects(p.data || [])
    setMyAssignments(a.data || [])
    setMyAttendance(att.data || [])
    setMyMarks(m.data || [])
    setLoading(false)
  }

  function calcAttendance() {
    const total = myAttendance.length
    const present = myAttendance.filter(a => a.status === 'present').length
    return total > 0 ? Math.round((present / total) * 100) : 0
  }

  function calcAvgScore() {
    const all = [...myMarks, ...myProjects, ...myAssignments]
    if (!all.length) return 0
    const total = all.reduce((s, m) => s + (m.marks || 0), 0)
    const max = all.reduce((s, m) => s + (m.max_marks || 100), 0)
    return max > 0 ? Math.round((total / max) * 100) : 0
  }

  function getGrade(score) {
    if (score >= 90) return { grade: 'A+', label: 'Outstanding', color: '#22c55e' }
    if (score >= 80) return { grade: 'A', label: 'Excellent', color: '#14b8a6' }
    if (score >= 70) return { grade: 'B+', label: 'Very Good', color: '#3b82f6' }
    if (score >= 60) return { grade: 'B', label: 'Good', color: '#8b5cf6' }
    if (score >= 50) return { grade: 'C', label: 'Satisfactory', color: '#f59e0b' }
    return { grade: 'D', label: 'Needs Improvement', color: '#ef4444' }
  }

  const score = calcAvgScore()
  const attendance = calcAttendance()
  const gradeInfo = getGrade(score)

  const certificates = [
    {
      id: 'completion',
      title: 'Course Completion Certificate',
      icon: '🎓',
      description: 'Overall course completion based on all metrics',
      eligible: score >= 50 && attendance >= 70,
      score, grade: gradeInfo.grade, attendance,
    },
    {
      id: 'excellence',
      title: 'Academic Excellence Award',
      icon: '🏆',
      description: 'For students scoring 85%+ average',
      eligible: score >= 85,
      score, grade: gradeInfo.grade, attendance,
    },
    {
      id: 'attendance',
      title: 'Perfect Attendance Certificate',
      icon: '⭐',
      description: 'For students with 90%+ attendance',
      eligible: attendance >= 90,
      score, grade: gradeInfo.grade, attendance,
    },
    {
      id: 'project',
      title: 'Project Mastery Certificate',
      icon: '💻',
      description: 'For completing 3+ approved projects',
      eligible: myProjects.filter(p => p.status === 'approved').length >= 3,
      score, grade: gradeInfo.grade, attendance,
    },
  ]

  function handleDownload(cert) {
    setSelectedCert(cert)
    setTimeout(() => window.print(), 300)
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
          <Link to="/projects"><button>📁 Projects</button></Link>
          <Link to="/assignments"><button>📝 Assignments</button></Link>
          <Link to="/attendance"><button>📅 Attendance</button></Link>
          <Link to="/leaves"><button>🏥 Leaves</button></Link>
          <button className="active">🎓 Certificates</button>
          <Link to="/profile"><button>👤 My Profile</button></Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1 className="dashboard-title">My Certificates</h1>
        </div>

        <div className="cert-stats">
          <div className="stat-box green">
            <div className="stat-box-value">{score}%</div>
            <div className="stat-box-label">Average Score</div>
          </div>
          <div className="stat-box blue">
            <div className="stat-box-value">{attendance}%</div>
            <div className="stat-box-label">Attendance Rate</div>
          </div>
          <div className="stat-box purple">
            <div className="stat-box-value" style={{ color: gradeInfo.color }}>{gradeInfo.grade}</div>
            <div className="stat-box-label">{gradeInfo.label}</div>
          </div>
          <div className="stat-box teal">
            <div className="stat-box-value">{certificates.filter(c => c.eligible).length}/{certificates.length}</div>
            <div className="stat-box-label">Certificates Earned</div>
          </div>
        </div>

        <div className="cert-grid">
          {certificates.map(cert => (
            <div key={cert.id} className={`cert-card ${cert.eligible ? 'earned' : 'locked'}`}>
              <div className="cert-icon">{cert.eligible ? cert.icon : '🔒'}</div>
              <h3>{cert.title}</h3>
              <p>{cert.description}</p>
              {cert.eligible ? (
                <div className="cert-earned-badge">✅ Earned</div>
              ) : (
                <div className="cert-locked-badge">Requirements not met</div>
              )}
              <div className="cert-details">
                <span>Score: <strong>{cert.score}%</strong></span>
                <span>Grade: <strong style={{ color: gradeInfo.color }}>{cert.grade}</strong></span>
                <span>Attendance: <strong>{cert.attendance}%</strong></span>
              </div>
              {cert.eligible && (
                <button className="btn btn-primary btn-cert-download" onClick={() => handleDownload(cert)}>
                  📥 Download Certificate
                </button>
              )}
            </div>
          ))}
        </div>
      </main>

      {/* Print-only certificate template */}
      {selectedCert && (
        <div className="print-certificate" ref={certRef}>
          <div className="cert-border">
            <div className="cert-watermark">APTECH PROCONNECT</div>
            <div className="cert-seal">🏆</div>
            <h2 className="cert-heading">Certificate of {selectedCert.id === 'excellence' ? 'Excellence' : selectedCert.id === 'attendance' ? 'Attendance' : selectedCert.id === 'project' ? 'Project Mastery' : 'Completion'}</h2>
            <p className="cert-subtitle">This is to certify that</p>
            <h1 className="cert-name">{profile?.full_name || 'Student'}</h1>
            <p className="cert-body">
              has successfully met all the requirements and is awarded this certificate for
              outstanding performance with a score of <strong>{score}%</strong> (Grade: <strong>{gradeInfo.grade}</strong>)
              and attendance rate of <strong>{attendance}%</strong>.
            </p>
            <div className="cert-footer-print">
              <div className="cert-sign">
                <div className="cert-line"></div>
                <span>Director</span>
              </div>
              <div className="cert-date-print">
                Date: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
              </div>
              <div className="cert-sign">
                <div className="cert-line"></div>
                <span>Head of Academics</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Certificates
