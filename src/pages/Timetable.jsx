import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function Timetable() {
  const { user, profile, isAdmin } = useAuth()
  const [schedule, setSchedule] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [currentDay, setCurrentDay] = useState(new Date().getDay() || 1)
  const [form, setForm] = useState({
    day: '1', subject: '', teacher: '', room: '', start_time: '09:00', end_time: '10:30', type: 'lecture', batch_id: ''
  })
  const [batches, setBatches] = useState([])

  const dayNames = ['', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

  useEffect(() => { loadData() }, [])

  async function loadData() {
    const { data: scheduleData } = await supabase
      .from('timetable')
      .select('*')
      .order('day', { ascending: true })
      .order('start_time', { ascending: true })
    
    const { data: batchesData } = await supabase.from('batches').select('*')
    setSchedule(scheduleData || [])
    setBatches(batchesData || [])
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    await supabase.from('timetable').insert([{ ...form, day: Number(form.day), created_by: user.id }])
    setForm({ day: '1', subject: '', teacher: '', room: '', start_time: '09:00', end_time: '10:30', type: 'lecture', batch_id: '' })
    setShowForm(false)
    loadData()
  }

  async function deleteEntry(id) {
    if (!confirm('Delete this schedule entry?')) return
    await supabase.from('timetable').delete().eq('id', id)
    loadData()
  }

  const typeIcons = { lecture: '📚', lab: '🔬', workshop: '🛠️', seminar: '🎤', exam: '📝', practical: '💻' }
  const typeColors = { lecture: 'blue', lab: 'green', workshop: 'orange', seminar: 'purple', exam: 'red', practical: 'teal' }

  const getScheduleForDay = (day) => schedule.filter(s => s.day === day)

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
          <button className="active">🗓️ Timetable</button>
          <Link to="/profile"><button>👤 My Profile</button></Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Weekly Timetable</h1>
          {isAdmin && (
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              {showForm ? 'Cancel' : '+ Add Class'}
            </button>
          )}
        </div>

        {isAdmin && showForm && (
          <form className="dashboard-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Day</label>
                <select value={form.day} onChange={e => setForm({...form, day: e.target.value})}>
                  {dayNames.slice(1).map((d, i) => <option key={i} value={i + 1}>{d}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Subject</label>
                <input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Type</label>
                <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                  <option value="lecture">Lecture</option>
                  <option value="lab">Lab</option>
                  <option value="workshop">Workshop</option>
                  <option value="seminar">Seminar</option>
                  <option value="exam">Exam</option>
                  <option value="practical">Practical</option>
                </select>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Teacher</label>
                <input value={form.teacher} onChange={e => setForm({...form, teacher: e.target.value})} />
              </div>
              <div className="form-group">
                <label>Room</label>
                <input value={form.room} onChange={e => setForm({...form, room: e.target.value})} placeholder="e.g. Lab 1" />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Start Time</label>
                <input type="time" value={form.start_time} onChange={e => setForm({...form, start_time: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>End Time</label>
                <input type="time" value={form.end_time} onChange={e => setForm({...form, end_time: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Batch</label>
                <select value={form.batch_id} onChange={e => setForm({...form, batch_id: e.target.value})}>
                  <option value="">All Batches</option>
                  {batches.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                </select>
              </div>
            </div>
            <button type="submit" className="btn btn-primary">Add to Timetable</button>
          </form>
        )}

        <div className="timetable-tabs">
          {dayNames.slice(1).map((day, i) => (
            <button
              key={i}
              className={`tt-tab ${currentDay === i + 1 ? 'active' : ''}`}
              onClick={() => setCurrentDay(i + 1)}
            >
              {day}
            </button>
          ))}
        </div>

        <div className="timetable-day">
          <h3 className="tt-day-title">{dayNames[currentDay]}</h3>
          <div className="timetable-entries">
            {getScheduleForDay(currentDay).length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">🏖️</div>
                <p>No classes scheduled for {dayNames[currentDay]}</p>
              </div>
            ) : (
              getScheduleForDay(currentDay).map(entry => (
                <div key={entry.id} className={`tt-entry tt-${typeColors[entry.type] || 'blue'}`}>
                  <div className="tt-time">
                    <span>{entry.start_time}</span>
                    <span className="tt-dash">→</span>
                    <span>{entry.end_time}</span>
                  </div>
                  <div className="tt-info">
                    <div className="tt-subject">
                      {typeIcons[entry.type] || '📚'} {entry.subject}
                    </div>
                    <div className="tt-meta">
                      {entry.teacher && <span>👨‍🏫 {entry.teacher}</span>}
                      {entry.room && <span>🏠 {entry.room}</span>}
                      <span className={`tt-type-badge tt-type-${entry.type}`}>{entry.type}</span>
                    </div>
                  </div>
                  {isAdmin && (
                    <button className="btn-sm btn-danger tt-delete" onClick={() => deleteEntry(entry.id)}>Delete</button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default Timetable
