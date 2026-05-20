import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function AuthCallback() {
  const navigate = useNavigate()
  const { isAdmin, isApproved } = useAuth()

  useEffect(() => {
    const handleCallback = async () => {
      // Supabase puts auth tokens in the URL hash or search params
      const hashParams = new URLSearchParams(window.location.hash.substring(1))
      const searchParams = new URLSearchParams(window.location.search)
      
      // Check for PKCE code exchange (newer Supabase flow)
      const code = searchParams.get('code')
      if (code) {
        await supabase.auth.exchangeCodeForSession(code)
      }

      // Small delay to let auth state propagate
      await new Promise(r => setTimeout(r, 500))

      // Redirect based on user role/approval
      if (isAdmin) {
        navigate('/admin', { replace: true })
      } else if (isApproved) {
        navigate('/dashboard', { replace: true })
      } else {
        navigate('/pending', { replace: true })
      }
    }

    handleCallback()
  }, [navigate, isAdmin, isApproved])

  return (
    <div className="loading-screen">
      <div className="spinner"></div>
      <p style={{ marginTop: '12px', color: 'var(--text-muted)' }}>Verifying your email...</p>
    </div>
  )
}

export default AuthCallback
