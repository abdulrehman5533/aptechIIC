import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../supabase/client'

function Settings() {
  const { user, profile, updateProfile, signOut } = useAuth()
  const [theme, setTheme] = useState(localStorage.getItem('app-theme') || 'system')
  const [language, setLanguage] = useState(localStorage.getItem('app-language') || 'en')
  const [notifPref, setNotifPref] = useState({
    email: true,
    push: true,
    project: true,
    assignment: true,
    announcement: true,
  })
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    applyTheme(theme)
  }, [theme])

  function applyTheme(t) {
    const root = document.documentElement
    if (t === 'dark') {
      root.setAttribute('data-theme', 'dark')
    } else if (t === 'light') {
      root.removeAttribute('data-theme')
    } else {
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
      if (prefersDark) {
        root.setAttribute('data-theme', 'dark')
      } else {
        root.removeAttribute('data-theme')
      }
    }
  }

  function handleThemeChange(t) {
    setTheme(t)
    localStorage.setItem('app-theme', t)
    applyTheme(t)
  }

  function handleLanguageChange(l) {
    setLanguage(l)
    localStorage.setItem('app-language', l)
  }

  function handleSaveNotifications() {
    localStorage.setItem('notif-prefs', JSON.stringify(notifPref))
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  async function handlePasswordChange(e) {
    e.preventDefault()
    const newPassword = e.target.newPassword.value
    const confirmPassword = e.target.confirmPassword.value
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match')
      return
    }
    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters')
      return
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) {
      alert(error.message)
    } else {
      alert('Password updated successfully!')
      e.target.reset()
    }
  }

  async function handleDeleteAccount() {
    if (!confirm('Are you sure you want to delete your account? This action cannot be undone.')) return
    if (!confirm('This will permanently delete all your data. Continue?')) return
    alert('Account deletion requested. Please contact admin to complete the process.')
  }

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
          <button className="active">⚙️ Settings</button>
          <Link to="/profile"><button>👤 My Profile</button></Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <h1 className="dashboard-title">Settings</h1>

        {/* Appearance */}
        <div className="settings-section">
          <h2 className="section-title">Appearance</h2>
          <div className="settings-card">
            <div className="setting-row">
              <div>
                <h4>Theme</h4>
                <p className="setting-desc">Choose your preferred color theme</p>
              </div>
              <div className="theme-toggle-group">
                {[
                  { value: 'light', icon: '☀️', label: 'Light' },
                  { value: 'dark', icon: '🌙', label: 'Dark' },
                  { value: 'system', icon: '💻', label: 'System' },
                ].map(t => (
                  <button
                    key={t.value}
                    className={`theme-btn ${theme === t.value ? 'active' : ''}`}
                    onClick={() => handleThemeChange(t.value)}
                  >
                    {t.icon} {t.label}
                  </button>
                ))}
              </div>
            </div>
            <div className="setting-row">
              <div>
                <h4>Language</h4>
                <p className="setting-desc">Select your preferred language</p>
              </div>
              <select value={language} onChange={e => handleLanguageChange(e.target.value)} className="setting-select">
                <option value="en">English</option>
                <option value="ur">اردو (Urdu)</option>
                <option value="ar">العربية (Arabic)</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="settings-section">
          <h2 className="section-title">Notification Preferences</h2>
          <div className="settings-card">
            {[
              { key: 'email', label: 'Email Notifications', desc: 'Receive email for important updates' },
              { key: 'push', label: 'Push Notifications', desc: 'Browser push notifications' },
              { key: 'project', label: 'Project Updates', desc: 'When project status changes' },
              { key: 'assignment', label: 'Assignment Alerts', desc: 'Due date reminders and feedback' },
              { key: 'announcement', label: 'Announcements', desc: 'New announcements from admin' },
            ].map(item => (
              <div key={item.key} className="setting-row">
                <div>
                  <h4>{item.label}</h4>
                  <p className="setting-desc">{item.desc}</p>
                </div>
                <label className="toggle-switch">
                  <input
                    type="checkbox"
                    checked={notifPref[item.key]}
                    onChange={e => setNotifPref({...notifPref, [item.key]: e.target.checked})}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            ))}
            <button className="btn btn-primary" onClick={handleSaveNotifications}>Save Preferences</button>
            {saved && <span className="settings-saved">✅ Saved!</span>}
          </div>
        </div>

        {/* Security */}
        <div className="settings-section">
          <h2 className="section-title">Security</h2>
          <div className="settings-card">
            <form onSubmit={handlePasswordChange} className="settings-form">
              <div className="form-row">
                <div className="form-group">
                  <label>New Password</label>
                  <input type="password" name="newPassword" placeholder="Min. 6 characters" required />
                </div>
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input type="password" name="confirmPassword" placeholder="Re-enter password" required />
                </div>
              </div>
              <button type="submit" className="btn btn-primary">Update Password</button>
            </form>
          </div>
        </div>

        {/* Danger Zone */}
        <div className="settings-section">
          <h2 className="section-title" style={{ color: '#ef4444' }}>Danger Zone</h2>
          <div className="settings-card danger-zone">
            <div className="setting-row">
              <div>
                <h4>Sign Out</h4>
                <p className="setting-desc">Sign out from your account</p>
              </div>
              <button className="btn btn-secondary" onClick={signOut}>Sign Out</button>
            </div>
            <div className="setting-row">
              <div>
                <h4 style={{ color: '#ef4444' }}>Delete Account</h4>
                <p className="setting-desc">Permanently delete your account and all data</p>
              </div>
              <button className="btn btn-danger-action" onClick={handleDeleteAccount}>Delete Account</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default Settings
