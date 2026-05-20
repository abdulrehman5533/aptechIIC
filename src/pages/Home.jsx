import { Link } from 'react-router-dom'
import heroImg from '../assets/hero.png'

function Home() {
  return (
    <div className="page home-page">
      <section className="hero-section">
        <div className="hero-content">
          <span className="hero-badge">🎓 Industry-Ready Training</span>
          <h1>
            Build Your <span className="highlight">IT Career</span> With Confidence
          </h1>
          <p className="hero-subtitle">
            Aptech ProConnect offers world-class IT training programs designed to make you job-ready. 
            From software development to data science — start your journey to a successful tech career today.
          </p>
          <div className="hero-actions">
            <Link to="/courses" className="btn btn-primary">
              Explore Courses
            </Link>
            <Link to="/register" className="btn btn-secondary">
              Enroll Now
            </Link>
          </div>
        </div>
        <div className="hero-image">
          <img src={heroImg} alt="IT Training and Education" />
        </div>
      </section>

      <section className="features-section">
        <div className="feature-card">
          <div className="feature-icon">💻</div>
          <h3>Live Projects</h3>
          <p>Work on real-world industry projects to build a strong portfolio that impresses employers.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">👨‍🏫</div>
          <h3>Expert Faculty</h3>
          <p>Learn from certified instructors with 10+ years of industry experience in top tech companies.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">🏢</div>
          <h3>100% Placement</h3>
          <p>Dedicated placement cell with partnerships across 500+ companies for guaranteed interviews.</p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">📜</div>
          <h3>Certifications</h3>
          <p>Earn globally recognized certificates that validate your skills and boost your resume.</p>
        </div>
      </section>

      <section className="courses-preview">
        <div className="section-header">
          <h2>Popular <span className="highlight">Courses</span></h2>
          <p>Industry-curated programs to fast-track your career</p>
        </div>
        <div className="course-grid">
          <div className="course-card">
            <div className="course-icon">⚛️</div>
            <h4>Full Stack Development</h4>
            <p>React, Node.js, MongoDB, Express — complete MERN stack mastery</p>
            <span className="course-duration">6 Months</span>
          </div>
          <div className="course-card">
            <div className="course-icon">📊</div>
            <h4>Data Science & AI</h4>
            <p>Python, Machine Learning, Deep Learning, NLP, and Data Analytics</p>
            <span className="course-duration">8 Months</span>
          </div>
          <div className="course-card">
            <div className="course-icon">🎨</div>
            <h4>UI/UX Design</h4>
            <p>Figma, Adobe XD, Design Systems, User Research, Prototyping</p>
            <span className="course-duration">4 Months</span>
          </div>
          <div className="course-card">
            <div className="course-icon">☁️</div>
            <h4>Cloud Computing</h4>
            <p>AWS, Azure, DevOps, Docker, Kubernetes, CI/CD pipelines</p>
            <span className="course-duration">5 Months</span>
          </div>
        </div>
      </section>

      <section className="stats-banner">
        <div className="stat-item">
          <span className="stat-number">15+</span>
          <span className="stat-label">Years of Excellence</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">50,000+</span>
          <span className="stat-label">Students Trained</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">500+</span>
          <span className="stat-label">Hiring Partners</span>
        </div>
        <div className="stat-item">
          <span className="stat-number">95%</span>
          <span className="stat-label">Placement Rate</span>
        </div>
      </section>

      <section className="cta-section">
        <h2>Ready to transform your career?</h2>
        <p>Join thousands of successful alumni working at top tech companies worldwide</p>
        <Link to="/register" className="btn btn-primary">
          Get Started Today
        </Link>
      </section>
    </div>
  )
}

export default Home
