import { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, profile, isAdmin, signOut } = useAuth()

  const publicLinks = [
    { to: '/', label: 'Home' },
    { to: '/about', label: 'About' },
    { to: '/courses', label: 'Courses' },
    { to: '/contact', label: 'Contact' },
  ]

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <NavLink to="/" className="navbar-brand" onClick={() => setMenuOpen(false)}>
          <svg className="brand-logo" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="40" height="40" rx="8" fill="#0d9488"/>
            <path d="M12 28L20 12L28 28H12Z" stroke="white" strokeWidth="2.5" strokeLinejoin="round"/>
            <circle cx="20" cy="22" r="3" fill="white"/>
          </svg>
          <span className="brand-text">
            Aptech <span className="brand-highlight">ProConnect</span>
          </span>
        </NavLink>

        <button
          className="menu-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          <span className={`hamburger ${menuOpen ? 'open' : ''}`}>
            <span></span>
            <span></span>
            <span></span>
          </span>
        </button>

        <ul className={`nav-links ${menuOpen ? 'active' : ''}`}>
          {publicLinks.map((link) => (
            <li key={link.to}>
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </NavLink>
            </li>
          ))}

          {user && (
            <li>
              <NavLink
                to={isAdmin ? '/admin' : '/dashboard'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
                onClick={() => setMenuOpen(false)}
              >
                {isAdmin ? '🛡️ Admin Panel' : '📊 Dashboard'}
              </NavLink>
            </li>
          )}

          {user ? (
            <li className="nav-auth">
              <div className="user-menu">
                <div className="user-avatar-sm">{profile?.full_name?.charAt(0) || 'U'}</div>
                <span className="user-name">{profile?.full_name || profile?.email}</span>
              </div>
              <button className="btn btn-secondary btn-sm" onClick={() => { signOut(); setMenuOpen(false); }}>
                Sign Out
              </button>
            </li>
          ) : (
            <li className="nav-auth">
              <Link to="/login" className="btn btn-secondary btn-sm" onClick={() => setMenuOpen(false)}>Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm" onClick={() => setMenuOpen(false)}>Register</Link>
            </li>
          )}
        </ul>
      </div>
    </nav>
  )
}

export default Navbar
