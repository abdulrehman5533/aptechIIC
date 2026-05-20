import { useAuth } from '../context/AuthContext'

function PendingApproval() {
  const { profile, signOut } = useAuth()

  return (
    <div className="auth-page">
      <div className="auth-card pending-card">
        <div className="auth-header">
          <span className="brand-icon">⏳</span>
          <h1>Account Pending</h1>
          <p>Your account is under review</p>
        </div>

        <div className="pending-content">
          <p>
            Hi <strong>{profile?.full_name || profile?.email}</strong>, your registration has been received.
            Your account is currently <strong>pending approval</strong> from the admin.
          </p>
          <p>
            You'll receive access to the student dashboard once your account is approved.
            This usually takes 1-2 business days.
          </p>
          <div className="pending-status">
            <div className="status-item">
              <span className="status-icon">✅</span>
              <span>Email Verified</span>
            </div>
            <div className="status-item">
              <span className="status-icon">⏳</span>
              <span>Admin Approval Pending</span>
            </div>
            <div className="status-item">
              <span className="status-icon">🔒</span>
              <span>Dashboard Access Locked</span>
            </div>
          </div>
        </div>

        <button className="btn btn-secondary btn-block" onClick={signOut}>
          Sign Out
        </button>
      </div>
    </div>
  )
}

export default PendingApproval
