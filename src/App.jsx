import Users from './components/Users.jsx'
import Posts from './components/Posts.jsx'

export default function App() {
  return (
    <div style={{ maxWidth: 880, margin: '0 auto', padding: 24, fontFamily: 'system-ui, sans-serif' }}>
      <h1>Users &amp; Posts</h1>
      <p style={{ color: '#666' }}>Full-stack demo — React + Express REST API.</p>
      <Users />
      <Posts />
    </div>
  )
}
