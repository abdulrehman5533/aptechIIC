import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Profile() {
  const { user, profile, updateProfile } = useAuth()
  const [form, setForm] = useState({
    full_name: profile?.full_name || '',
    phone: profile?.phone || '',
    roll_number: profile?.roll_number || '',
    address: profile?.address || '',
    city: profile?.city || '',
    bio: profile?.bio || '',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    const { error } = await updateProfile(form)
    if (!error) {
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    }
    setSaving(false)
  }

  return (
    <div className="dashboard-page student-page">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header"><svg className="brand-logo-sm" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg"><rect width="32" height="32" rx="6" fill="#0d9488"/><path d="M10 22L16 10L22 22H10Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/><circle cx="16" cy="17" r="2.5" fill="white"/></svg><span className="sidebar-title">Student Portal</span></div>
        <nav className="sidebar-nav">
          <Link to="/dashboard"><button>📊 Dashboard</button></Link>
          <Link to="/projects"><button>📁 Projects</button></Link>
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
          <button className="active">👤 My Profile</button>
        </nav>
      </aside>
      <main className="dashboard-main">
        <h1 className="dashboard-title">My Profile</h1>

        <div className="profile-card">
          <div className="profile-avatar-section">
            <div className="profile-avatar">{profile?.full_name?.charAt(0) || 'S'}</div>
            <div className="profile-info">
              <h2>{profile?.full_name || 'Student'}</h2>
              <p>{profile?.email}</p>
              <span className={`badge badge-${profile?.status}`}>{profile?.status}</span>
              <span className="badge badge-role">{profile?.role}</span>
            </div>
          </div>
        </div>

        {saved && <div className="auth-success">✅ Profile updated successfully!</div>}

        <form className="dashboard-form profile-form" onSubmit={handleSubmit}>
          <h3>Edit Profile</h3>
          <div className="form-row">
            <div className="form-group"><label>Full Name</label><input name="full_name" value={form.full_name} onChange={handleChange} /></div>
            <div className="form-group"><label>Phone</label><input name="phone" value={form.phone} onChange={handleChange} placeholder="+92 300 1234567" /></div>
          </div>
          <div className="form-row">
            <div className="form-group"><label>Roll Number</label><input name="roll_number" value={form.roll_number} onChange={handleChange} /></div>
            <div className="form-group"><label>City</label><input name="city" value={form.city} onChange={handleChange} /></div>
          </div>
          <div className="form-group"><label>Address</label><input name="address" value={form.address} onChange={handleChange} /></div>
          <div className="form-group"><label>Bio</label><textarea name="bio" value={form.bio} onChange={handleChange} rows={4} placeholder="Tell us about yourself..." /></div>
          <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
        </form>
      </main>
    </div>
  )
}

export default Profile
