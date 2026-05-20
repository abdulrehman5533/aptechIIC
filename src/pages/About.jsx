function About() {
  return (
    <div className="page about-page">
      <section className="page-header">
        <h1>About <span className="highlight">Aptech</span></h1>
        <p className="page-description">
          Pioneering IT education and career transformation since 2010
        </p>
      </section>

      <section className="about-content">
        <div className="about-story">
          <div className="about-text">
            <h2>Our Story</h2>
            <p>
              Aptech ProConnect was founded with a singular vision: to bridge the gap between academic 
              education and industry requirements. What started as a small computer training center in 2010 
              has grown into one of Pakistan's most trusted IT education institutions.
            </p>
            <p>
              We recognized that traditional education often fails to prepare students for real-world tech jobs. 
              Our founder, a former Silicon Valley engineer, designed a curriculum that mirrors actual industry 
              workflows — teaching not just theory, but practical skills that employers demand.
            </p>
            <p>
              Today, Aptech ProConnect operates 12 centers across Pakistan, has trained over 50,000 students, 
              and maintains partnerships with 500+ hiring companies. Our alumni work at Google, Microsoft, 
              Careem, Systems Limited, and countless startups worldwide.
            </p>
          </div>
          <div className="about-stats">
            <div className="stat-card">
              <span className="stat-number">15+</span>
              <span className="stat-label">Years of Excellence</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">50K+</span>
              <span className="stat-label">Students Trained</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">12</span>
              <span className="stat-label">Centers Nationwide</span>
            </div>
            <div className="stat-card">
              <span className="stat-number">500+</span>
              <span className="stat-label">Hiring Partners</span>
            </div>
          </div>
        </div>

        <div className="about-values">
          <h2>Our Values</h2>
          <div className="values-grid">
            <div className="value-card">
              <div className="value-icon">🎯</div>
              <h3>Industry First</h3>
              <p>
                Our curriculum is co-designed with hiring managers from top tech companies. 
                Every course module is vetted for real-world applicability.
              </p>
            </div>
            <div className="value-card">
              <div className="value-icon">🤝</div>
              <h3>Student Success</h3>
              <p>
                Your success is our only metric. From personalized mentorship to placement 
                support, we stay with you until you land your dream job.
              </p>
            </div>
            <div className="value-card">
              <div className="value-icon">🚀</div>
              <h3>Innovation</h3>
              <p>
                Technology evolves daily — so do we. Our courses are updated quarterly 
                to include the latest frameworks, tools, and best practices.
              </p>
            </div>
          </div>
        </div>

        <div className="about-programs">
          <h2>What We Offer</h2>
          <div className="programs-grid">
            <div className="program-card">
              <div className="program-icon">💻</div>
              <h4>Software Development</h4>
              <p>Full Stack, Mobile, Backend, and DevOps tracks with live project experience</p>
            </div>
            <div className="program-card">
              <div className="program-icon">📊</div>
              <h4>Data & AI</h4>
              <p>Data Science, Machine Learning, Business Intelligence, and Analytics</p>
            </div>
            <div className="program-card">
              <div className="program-icon">🎨</div>
              <h4>Design & Creative</h4>
              <p>UI/UX Design, Graphic Design, Motion Graphics, and Video Editing</p>
            </div>
            <div className="program-card">
              <div className="program-icon">🛡️</div>
              <h4>Cybersecurity</h4>
              <p>Ethical Hacking, Network Security, and Cloud Security fundamentals</p>
            </div>
            <div className="program-card">
              <div className="program-icon">☁️</div>
              <h4>Cloud & DevOps</h4>
              <p>AWS, Azure, Docker, Kubernetes, and Infrastructure as Code</p>
            </div>
            <div className="program-card">
              <div className="program-icon">📱</div>
              <h4>Digital Marketing</h4>
              <p>SEO, SEM, Social Media, Content Strategy, and Growth Hacking</p>
            </div>
          </div>
        </div>

        <div className="about-team">
          <h2>Leadership Team</h2>
          <div className="team-grid">
            <div className="team-card">
              <div className="team-avatar">👨‍💼</div>
              <h4>Ahmed Hassan</h4>
              <span className="team-role">Founder & CEO</span>
              <p>Former Google Engineer, Stanford Alum</p>
            </div>
            <div className="team-card">
              <div className="team-avatar">👩‍💼</div>
              <h4>Sara Khalid</h4>
              <span className="team-role">Academic Director</span>
              <p>PhD Computer Science, MIT</p>
            </div>
            <div className="team-card">
              <div className="team-avatar">👨‍💼</div>
              <h4>Omar Farooq</h4>
              <span className="team-role">Head of Placements</span>
              <p>15+ years in Tech Recruitment</p>
            </div>
            <div className="team-card">
              <div className="team-avatar">👩‍💼</div>
              <h4>Fatima Noor</h4>
              <span className="team-role">Lead Instructor</span>
              <p>Ex-Microsoft Principal Engineer</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default About
