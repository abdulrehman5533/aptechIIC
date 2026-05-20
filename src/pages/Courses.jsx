import { useState } from 'react'

const courseCategories = [
  {
    id: 'development',
    name: 'Development',
    icon: '💻',
    items: [
      { name: 'MERN Stack Development', desc: 'MongoDB, Express, React, Node.js — build full-stack web apps', duration: '6 Months', level: 'Beginner to Advanced', popular: true },
      { name: 'React Native Mobile Apps', desc: 'Cross-platform mobile development with React Native', duration: '4 Months', level: 'Intermediate', popular: false },
      { name: 'Python Backend Development', desc: 'Django, FastAPI, PostgreSQL, REST APIs, GraphQL', duration: '5 Months', level: 'Beginner', popular: true },
      { name: 'Java Spring Boot', desc: 'Enterprise Java development with Spring Boot, Hibernate', duration: '6 Months', level: 'Intermediate', popular: false },
      { name: 'ASP.NET Core', desc: 'C#, .NET Core, Entity Framework, MVC architecture', duration: '5 Months', level: 'Beginner', popular: false },
    ],
  },
  {
    id: 'data',
    name: 'Data & AI',
    icon: '📊',
    items: [
      { name: 'Data Science Fundamentals', desc: 'Python, Pandas, NumPy, Matplotlib, Statistical Analysis', duration: '4 Months', level: 'Beginner', popular: true },
      { name: 'Machine Learning', desc: 'Scikit-learn, TensorFlow, Neural Networks, Deep Learning', duration: '6 Months', level: 'Intermediate', popular: true },
      { name: 'Business Intelligence', desc: 'Power BI, Tableau, SQL, Data Warehousing, ETL', duration: '3 Months', level: 'Beginner', popular: false },
      { name: 'Natural Language Processing', desc: 'Text processing, sentiment analysis, chatbots, transformers', duration: '4 Months', level: 'Advanced', popular: false },
    ],
  },
  {
    id: 'design',
    name: 'Design',
    icon: '🎨',
    items: [
      { name: 'UI/UX Design Masterclass', desc: 'Figma, Adobe XD, Design Systems, User Research, Prototyping', duration: '4 Months', level: 'Beginner', popular: true },
      { name: 'Graphic Design', desc: 'Photoshop, Illustrator, Brand Identity, Print Design', duration: '3 Months', level: 'Beginner', popular: false },
      { name: 'Motion Graphics', desc: 'After Effects, Premiere Pro, Animation, Video Editing', duration: '4 Months', level: 'Intermediate', popular: true },
    ],
  },
  {
    id: 'cloud',
    name: 'Cloud & Security',
    icon: '☁️',
    items: [
      { name: 'AWS Cloud Practitioner', desc: 'EC2, S3, RDS, Lambda, CloudFormation, best practices', duration: '3 Months', level: 'Beginner', popular: true },
      { name: 'DevOps Engineering', desc: 'Docker, Kubernetes, Jenkins, GitHub Actions, Terraform', duration: '5 Months', level: 'Intermediate', popular: true },
      { name: 'Cybersecurity Fundamentals', desc: 'Network security, ethical hacking, risk assessment', duration: '4 Months', level: 'Beginner', popular: false },
      { name: 'Azure Solutions Architect', desc: 'Azure services, architecture design, cost optimization', duration: '4 Months', level: 'Advanced', popular: false },
    ],
  },
]

function Courses() {
  const [activeCategory, setActiveCategory] = useState('development')

  const currentCategory = courseCategories.find((cat) => cat.id === activeCategory)

  return (
    <div className="page courses-page">
      <section className="page-header">
        <h1>Our <span className="highlight">Courses</span></h1>
        <p className="page-description">
          Industry-aligned programs designed to make you job-ready from day one
        </p>
      </section>

      <div className="courses-layout">
        <nav className="courses-categories">
          {courseCategories.map((cat) => (
            <button
              key={cat.id}
              className={`category-btn ${activeCategory === cat.id ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              <span className="category-icon">{cat.icon}</span>
              <span className="category-name">{cat.name}</span>
            </button>
          ))}
        </nav>

        <div className="courses-list">
          <h2 className="courses-category-title">
            {currentCategory.icon} {currentCategory.name}
          </h2>
          <div className="courses-grid">
            {currentCategory.items.map((item, index) => (
              <div key={index} className={`course-card ${item.popular ? 'popular' : ''}`}>
                {item.popular && <span className="popular-badge">🔥 Popular</span>}
                <div className="course-card-content">
                  <div className="course-card-header">
                    <h3>{item.name}</h3>
                  </div>
                  <p>{item.desc}</p>
                  <div className="course-meta">
                    <span className="course-duration">⏱️ {item.duration}</span>
                    <span className="course-level">📈 {item.level}</span>
                  </div>
                  <button className="btn btn-primary btn-enroll">Enroll Now</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Courses
