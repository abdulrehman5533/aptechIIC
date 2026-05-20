import { useState } from 'react'
import { supabase } from '../supabase/client'

function Contact() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: '',
  })
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitted(false)
    setError('')
    setLoading(true)

    const { error: supaError } = await supabase
      .from('contacts')
      .insert([formData])

    if (supaError) {
      setError('Failed to send message. Please try again.')
    } else {
      setSubmitted(true)
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' })
    }
    setLoading(false)
  }

  return (
    <div className="page contact-page">
      <section className="page-header">
        <h1>Contact <span className="highlight">Us</span></h1>
        <p className="page-description">
          We'd love to hear from you — reach out anytime!
        </p>
      </section>

      <div className="contact-layout">
        <div className="contact-info">
          <div className="info-card">
            <div className="info-icon">📍</div>
            <h3>Visit Us</h3>
            <p>2nd Floor, Tech Tower, Main Boulevard</p>
            <p>Lahore, Pakistan</p>
          </div>
          <div className="info-card">
            <div className="info-icon">📞</div>
            <h3>Call Us</h3>
            <p>+92 300 1234567</p>
            <p>+92 42 35761234</p>
          </div>
          <div className="info-card">
            <div className="info-icon">⏰</div>
            <h3>Office Hours</h3>
            <p>Mon - Sat: 9:00 AM - 7:00 PM</p>
            <p>Sunday: Closed</p>
          </div>
          <div className="info-card">
            <div className="info-icon">✉️</div>
            <h3>Email Us</h3>
            <p>info@aptechproconnect.com</p>
            <p>admissions@aptechproconnect.com</p>
          </div>
        </div>

        <div className="contact-form-wrapper">
          <h2>Send us a Message</h2>
          {submitted && (
            <div className="success-message">
              ✅ Thank you! We'll get back to you within 24 hours.
            </div>
          )}
          {error && <div className="auth-error">{error}</div>}
          <form className="contact-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">Full Name *</label>
                <input type="text" id="name" name="name" value={formData.name} onChange={handleChange} placeholder="Your name" required />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email Address *</label>
                <input type="email" id="email" name="email" value={formData.email} onChange={handleChange} placeholder="your@email.com" required />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input type="tel" id="phone" name="phone" value={formData.phone} onChange={handleChange} placeholder="+92 300 1234567" />
              </div>
              <div className="form-group">
                <label htmlFor="subject">Subject *</label>
                <select id="subject" name="subject" value={formData.subject} onChange={handleChange} required>
                  <option value="">Select a subject</option>
                  <option value="admission">Admission Inquiry</option>
                  <option value="course">Course Information</option>
                  <option value="placement">Placement Support</option>
                  <option value="feedback">Feedback</option>
                  <option value="complaint">Complaint</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div className="form-group full-width">
              <label htmlFor="message">Message *</label>
              <textarea id="message" name="message" value={formData.message} onChange={handleChange} placeholder="How can we help you?" rows="5" required />
            </div>
            <button type="submit" className="btn btn-primary btn-submit" disabled={loading}>
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Contact
