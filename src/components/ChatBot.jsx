import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

const quickReplies = [
  { label: 'Course Info', message: 'Tell me about available courses' },
  { label: 'Fee Structure', message: 'What is the fee structure?' },
  { label: 'Attendance Policy', message: 'What is the attendance policy?' },
  { label: 'Placement Help', message: 'How does placement support work?' },
]

const botResponses = {
  courses: "We offer MERN Stack, Data Science & AI, UI/UX Design, Cloud Computing, Python Backend, and more! Visit the Courses page for full details.",
  fee: "Fee structure varies by course. MERN Stack: Rs. 45,000, Data Science: Rs. 55,000, UI/UX Design: Rs. 35,000. Installment plans available! Contact admissions for details.",
  attendance: "Students must maintain 70%+ attendance to be eligible for certificates. Late arrivals count as half-day. Attendance is tracked daily through the portal.",
  placement: "We have 500+ hiring partners including Systems Limited, Careem, and international companies. 95% placement rate with average starting salary of Rs. 80,000+. Dedicated placement cell provides resume building, mock interviews, and job referrals.",
  project: "You can submit projects through the Projects page. Each project is reviewed by instructors. Approved projects count toward your certificate eligibility. Minimum 3 approved projects required.",
  assignment: "Assignments can be found on the Assignments page. Check due dates carefully! Late submissions may receive reduced marks. Contact your instructor for extensions.",
  leave: "You can apply for sick, casual, or emergency leaves through the Leaves page. Leaves require admin approval. Maximum 5 casual leaves per semester.",
  certificate: "Certificates are awarded based on: 70%+ attendance, 50%+ average score, and 3+ approved projects. Visit the Certificates page to check your eligibility and download.",
  default: "I'm Aptech's virtual assistant! I can help with: courses, fees, attendance, placements, projects, assignments, leaves, and certificates. What would you like to know?",
}

function getBotResponse(message) {
  const lower = message.toLowerCase()
  if (lower.includes('course') || lower.includes('program') || lower.includes('learn')) return botResponses.courses
  if (lower.includes('fee') || lower.includes('cost') || lower.includes('price') || lower.includes('payment')) return botResponses.fee
  if (lower.includes('attend') || lower.includes('absent') || lower.includes('late')) return botResponses.attendance
  if (lower.includes('place') || lower.includes('job') || lower.includes('career') || lower.includes('hir')) return botResponses.placement
  if (lower.includes('project') || lower.includes('submit')) return botResponses.project
  if (lower.includes('assignment') || lower.includes('homework') || lower.includes('due')) return botResponses.assignment
  if (lower.includes('leave') || lower.includes('sick') || lower.includes('holiday')) return botResponses.leave
  if (lower.includes('certif') || lower.includes('degree') || lower.includes('grade')) return botResponses.certificate
  return botResponses.default
}

function ChatBot() {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    { role: 'bot', content: "Hello! 👋 I'm Aptech's virtual assistant. How can I help you today?", time: new Date() }
  ])
  const [input, setInput] = useState('')
  const { profile } = useAuth()

  function handleSend(text) {
    const msg = text || input
    if (!msg.trim()) return

    const userMsg = { role: 'user', content: msg, time: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput('')

    setTimeout(() => {
      const botMsg = { role: 'bot', content: getBotResponse(msg), time: new Date() }
      setMessages(prev => [...prev, botMsg])
    }, 800)
  }

  return (
    <div className="chatbot-container">
      {isOpen && (
        <div className="chatbot-window">
          <div className="chatbot-header">
            <div className="chatbot-header-info">
              <div className="chatbot-avatar">🤖</div>
              <div>
                <h4>Aptech Assistant</h4>
                <span className="chatbot-status">Always Online</span>
              </div>
            </div>
            <button className="chatbot-close" onClick={() => setIsOpen(false)}>✕</button>
          </div>

          <div className="chatbot-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`chatbot-message ${msg.role}`}>
                {msg.role === 'bot' && <div className="msg-avatar">🤖</div>}
                <div className="msg-bubble">{msg.content}</div>
              </div>
            ))}
          </div>

          <div className="chatbot-quick-replies">
            {quickReplies.map((qr, i) => (
              <button key={i} className="quick-reply-btn" onClick={() => handleSend(qr.message)}>
                {qr.label}
              </button>
            ))}
          </div>

          <div className="chatbot-input-area">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              placeholder="Type a message..."
              onKeyDown={e => e.key === 'Enter' && handleSend()}
            />
            <button className="chatbot-send" onClick={() => handleSend()} disabled={!input.trim()}>
              ➤
            </button>
          </div>
        </div>
      )}

      <button
        className={`chatbot-fab ${isOpen ? 'open' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-label="Open chatbot"
      >
        {isOpen ? '✕' : '💬'}
      </button>
    </div>
  )
}

export default ChatBot
