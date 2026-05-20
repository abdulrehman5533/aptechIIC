import { Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ChatBot from './components/ChatBot'
import { AuthRoute, AdminRoute, StudentRoute, ProtectedRoute } from './components/ProtectedRoute'

import Home from './pages/Home'
import About from './pages/About'
import Courses from './pages/Courses'
import Contact from './pages/Contact'
import Login from './pages/Login'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import AdminPanel from './pages/AdminPanel'
import StudentDashboard from './pages/StudentDashboard'
import PendingApproval from './pages/PendingApproval'
import Projects from './pages/Projects'
import Assignments from './pages/Assignments'
import AttendancePage from './pages/AttendancePage'
import Leaves from './pages/Leaves'
import Profile from './pages/Profile'
import Notifications from './pages/Notifications'
import Announcements from './pages/Announcements'
import Certificates from './pages/Certificates'
import Resources from './pages/Resources'
import Forum from './pages/Forum'
import Fees from './pages/Fees'
import Settings from './pages/Settings'
import Leaderboard from './pages/Leaderboard'
import Timetable from './pages/Timetable'
import AuthCallback from './pages/AuthCallback'

import './App.css'

function App() {
  return (
    <AuthProvider>
      <div className="app-layout">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/courses" element={<Courses />} />
            <Route path="/contact" element={<Contact />} />

            <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />
            <Route path="/register" element={<AuthRoute><Register /></AuthRoute>} />
            <Route path="/forgot-password" element={<AuthRoute><ForgotPassword /></AuthRoute>} />
            <Route path="/pending" element={<ProtectedRoute><PendingApproval /></ProtectedRoute>} />
            <Route path="/auth/callback" element={<AuthCallback />} />

            <Route path="/admin" element={<AdminRoute><AdminPanel /></AdminRoute>} />
            <Route path="/announcements" element={<ProtectedRoute><Announcements /></ProtectedRoute>} />

            <Route path="/dashboard" element={<StudentRoute><StudentDashboard /></StudentRoute>} />
            <Route path="/projects" element={<StudentRoute><Projects /></StudentRoute>} />
            <Route path="/assignments" element={<StudentRoute><Assignments /></StudentRoute>} />
            <Route path="/attendance" element={<StudentRoute><AttendancePage /></StudentRoute>} />
            <Route path="/leaves" element={<StudentRoute><Leaves /></StudentRoute>} />
            <Route path="/profile" element={<StudentRoute><Profile /></StudentRoute>} />
            <Route path="/notifications" element={<StudentRoute><Notifications /></StudentRoute>} />
            <Route path="/certificates" element={<StudentRoute><Certificates /></StudentRoute>} />
            <Route path="/resources" element={<StudentRoute><Resources /></StudentRoute>} />
            <Route path="/forum" element={<StudentRoute><Forum /></StudentRoute>} />
            <Route path="/fees" element={<StudentRoute><Fees /></StudentRoute>} />
            <Route path="/settings" element={<StudentRoute><Settings /></StudentRoute>} />
            <Route path="/leaderboard" element={<StudentRoute><Leaderboard /></StudentRoute>} />
            <Route path="/timetable" element={<StudentRoute><Timetable /></StudentRoute>} />
          </Routes>
        </main>
        <Footer />
        <ChatBot />
      </div>
    </AuthProvider>
  )
}

export default App
