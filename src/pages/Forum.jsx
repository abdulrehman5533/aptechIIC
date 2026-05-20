import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabase/client'
import { useAuth } from '../context/AuthContext'

function Forum() {
  const { user, profile } = useAuth()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedPost, setSelectedPost] = useState(null)
  const [replyText, setReplyText] = useState('')
  const [form, setForm] = useState({ title: '', content: '', category: 'general' })

  useEffect(() => { loadPosts() }, [])

  async function loadPosts() {
    const { data } = await supabase
      .from('forum_posts')
      .select('*, profiles:forum_posts_user_id_fkey(full_name, email)')
      .order('created_at', { ascending: false })
    
    // Try loading with replies
    let postsData = data || []
    
    for (let i = 0; i < postsData.length; i++) {
      const { data: replies } = await supabase
        .from('forum_replies')
        .select('*')
        .eq('post_id', postsData[i].id)
        .order('created_at', { ascending: true })
      postsData[i].replies = replies || []
    }
    
    setPosts(postsData)
    setLoading(false)
  }

  async function handleSubmit(e) {
    e.preventDefault()
    await supabase.from('forum_posts').insert([{
      ...form,
      user_id: user.id,
    }])
    setForm({ title: '', content: '', category: 'general' })
    setShowForm(false)
    loadPosts()
  }

  async function handleReply(postId) {
    if (!replyText.trim()) return
    await supabase.from('forum_replies').insert([{
      post_id: postId,
      user_id: user.id,
      content: replyText,
    }])
    setReplyText('')
    loadPosts()
  }

  async function deletePost(id) {
    if (!confirm('Delete this post?')) return
    await supabase.from('forum_posts').delete().eq('id', id)
    setSelectedPost(null)
    loadPosts()
  }

  const categoryIcons = {
    general: '💬', help: '❓', project: '💻', career: '💼', resources: '📚', showcase: '🎨'
  }

  if (loading) return <div className="loading-screen"><div className="spinner"></div></div>

  return (
    <div className="dashboard-page student-page">
      <aside className="dashboard-sidebar">
        <div className="sidebar-header">
          <svg className="brand-logo-sm" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="6" fill="#0d9488"/>
            <path d="M10 22L16 10L22 22H10Z" stroke="white" strokeWidth="2" strokeLinejoin="round"/>
            <circle cx="16" cy="17" r="2.5" fill="white"/>
          </svg>
          <span className="sidebar-title">Student Portal</span>
        </div>
        <nav className="sidebar-nav">
          <Link to="/dashboard"><button>📊 Dashboard</button></Link>
          <Link to="/projects"><button>📁 Projects</button></Link>
          <Link to="/assignments"><button>📝 Assignments</button></Link>
          <Link to="/attendance"><button>📅 Attendance</button></Link>
          <Link to="/leaves"><button>🏥 Leaves</button></Link>
          <button className="active">💬 Forum</button>
          <Link to="/profile"><button>👤 My Profile</button></Link>
        </nav>
      </aside>

      <main className="dashboard-main">
        <div className="dashboard-header">
          <h1 className="dashboard-title">Discussion Forum</h1>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? 'Cancel' : '+ New Post'}
          </button>
        </div>

        {showForm && (
          <form className="dashboard-form" onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Title</label>
                <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
              </div>
              <div className="form-group">
                <label>Category</label>
                <select value={form.category} onChange={e => setForm({...form, category: e.target.value})}>
                  <option value="general">General Discussion</option>
                  <option value="help">Help & Q&A</option>
                  <option value="project">Project Showcase</option>
                  <option value="career">Career Talk</option>
                  <option value="resources">Study Resources</option>
                  <option value="showcase">Creative Showcase</option>
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Content</label>
              <textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})} rows={4} required />
            </div>
            <button type="submit" className="btn btn-primary">Post Discussion</button>
          </form>
        )}

        <div className="forum-list">
          {posts.map(post => (
            <div key={post.id} className="forum-card">
              <div className="forum-header">
                <span className="forum-category-badge">
                  {categoryIcons[post.category] || '💬'} {post.category}
                </span>
                <span className="forum-date">{new Date(post.created_at).toLocaleDateString()}</span>
              </div>
              <h3 className="forum-title" onClick={() => setSelectedPost(selectedPost?.id === post.id ? null : post)}>
                {post.title}
              </h3>
              <p className="forum-excerpt">{post.content}</p>
              <div className="forum-meta">
                <span className="forum-author">
                  <span className="forum-author-avatar">{(post.profiles?.full_name || 'U').charAt(0)}</span>
                  {post.profiles?.full_name || 'Unknown'}
                </span>
                <span className="forum-replies-count">💬 {(post.replies || []).length} replies</span>
              </div>

              {selectedPost?.id === post.id && (
                <div className="forum-detail">
                  <div className="forum-replies">
                    {(post.replies || []).map(reply => (
                      <div key={reply.id} className="forum-reply">
                        <div className="reply-avatar">{(profile?.full_name || 'U').charAt(0)}</div>
                        <div className="reply-content">
                          <p>{reply.content}</p>
                          <span className="reply-time">{new Date(reply.created_at).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="reply-form">
                    <input
                      value={replyText}
                      onChange={e => setReplyText(e.target.value)}
                      placeholder="Write a reply..."
                      onKeyDown={e => e.key === 'Enter' && handleReply(post.id)}
                    />
                    <button className="btn btn-primary btn-sm" onClick={() => handleReply(post.id)}>Reply</button>
                  </div>
                  {post.user_id === user.id && (
                    <button className="btn-sm btn-danger" onClick={() => deletePost(post.id)} style={{ marginTop: '8px' }}>Delete Post</button>
                  )}
                </div>
              )}
            </div>
          ))}
          {posts.length === 0 && (
            <div className="empty-state">
              <div className="empty-icon">💬</div>
              <p>No discussions yet. Start one!</p>
            </div>
          )}
        </div>
      </main>
    </div>
  )
}

export default Forum
