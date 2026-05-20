import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

function Register() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const { signUp } = useAuth()
  const navigate = useNavigate()

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)
    const { data, error } = await signUp(form.email, form.password, form.fullName)
    if (error) {
      // Show user-friendly error messages
      let msg = error.message
      if (msg.includes('already registered')) {
        msg = 'This email is already registered. Please sign in instead.'
      } else if (msg.includes('Password')) {
        msg = 'Password must be at least 6 characters.'
      } else if (msg.includes('rate limit')) {
        msg = 'Too many attempts. Please wait a moment and try again.'
      } else if (msg.includes('Database error') || msg.includes('save')) {
        msg = 'Account created but profile setup had an issue. Please try signing in, or contact support.'
      }
      setError(msg)
    } else {
      // Check if user needs email confirmation
      if (data?.user && !data.session) {
        setSuccess(true)
      } else if (data?.user && data.session) {
        // Auto-confirmed - go to pending page
        navigate('/pending')
      } else {
        setSuccess(true)
      }
    }
    setLoading(false)
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header">
          <svg className="brand-logo-lg" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="40" height="40" rx="8" fill="#0d9488"/>
            <path d="M12 28L20 12L28 28H12Z" stroke="white" strokeWidth="2.5" strokeLinejoin="round"/>
            <circle cx="20" cy="22" r="3" fill="white"/>
          </svg>
          <h1>Create Account</h1>
          <p>Register for Aptech ProConnect</p>
        </div>

        {error && <div className="auth-error">{error}</div>}
        {success && (
          <div className="auth-success">
            ✅ Registration successful! Please check your email to verify your account.
            Redirecting to login...
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label htmlFor="reg-name">Full Name</label>
            <input
              id="reg-name"
              name="fullName"
              type="text"
              placeholder="Your full name"
              value={form.fullName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-email">Email Address</label>
            <input
              id="reg-email"
              name="email"
              type="email"
              placeholder="you@email.com"
              value={form.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              name="password"
              type="password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="reg-confirm">Confirm Password</label>
            <input
              id="reg-confirm"
              name="confirmPassword"
              type="password"
              placeholder="Re-enter password"
              value={form.confirmPassword}
              onChange={handleChange}
              required
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block" disabled={loading || success}>
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <div className="auth-footer">
          Already have an account? <Link to="/login">Sign In</Link>
        </div>
      </div>
    </div>
  )
}

export default Register
