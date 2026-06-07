import { useState, useEffect } from 'react';
import { listPosts, createPost, updatePost, deletePost, listUsers } from './api.js';

const s = {
  section: { marginBottom: 40 },
  card: {
    padding: '12px 14px', marginBottom: 10, borderRadius: 6,
    background: '#f8f9fa', border: '1px solid #e9ecef',
  },
  cardHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  title: { fontWeight: 600, fontSize: 15, marginBottom: 4 },
  meta: { fontSize: 12, color: '#888', marginBottom: 6 },
  body: { fontSize: 14, color: '#333', lineHeight: 1.5 },
  actions: { display: 'flex', gap: 8, flexShrink: 0 },
  btn: { padding: '5px 12px', borderRadius: 4, border: 'none', cursor: 'pointer', fontSize: 13 },
  editBtn: { background: '#0d6efd', color: '#fff' },
  deleteBtn: { background: '#dc3545', color: '#fff' },
  saveBtn: { background: '#198754', color: '#fff' },
  cancelBtn: { background: '#6c757d', color: '#fff' },
  form: {
    marginTop: 16, padding: 14, background: '#f8f9fa',
    borderRadius: 6, border: '1px solid #e9ecef',
    display: 'flex', flexDirection: 'column', gap: 10,
  },
  formRow: { display: 'flex', gap: 8, flexWrap: 'wrap' },
  input: { padding: '6px 10px', borderRadius: 4, border: '1px solid #ced4da', fontSize: 14, flex: 1, minWidth: 160 },
  textarea: {
    padding: '6px 10px', borderRadius: 4, border: '1px solid #ced4da',
    fontSize: 14, resize: 'vertical', minHeight: 72, fontFamily: 'inherit',
  },
  select: { padding: '6px 10px', borderRadius: 4, border: '1px solid #ced4da', fontSize: 14 },
  submitBtn: { alignSelf: 'flex-start', padding: '6px 16px', borderRadius: 4, border: 'none', cursor: 'pointer', background: '#0d6efd', color: '#fff', fontSize: 14 },
  error: { color: '#dc3545', fontSize: 14 },
  editField: { padding: '5px 8px', borderRadius: 4, border: '1px solid #ced4da', fontSize: 14, width: '100%', boxSizing: 'border-box', fontFamily: 'inherit' },
};

function PostCard({ post, users, onUpdated, onDeleted }) {
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(post.title);
  const [body, setBody] = useState(post.body);
  const [userId, setUserId] = useState(post.userId);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const author = users.find(u => u.id === post.userId);

  async function handleSave() {
    setSaving(true);
    setErr('');
    try {
      const updated = await updatePost(post.id, { title, body, userId: Number(userId) });
      onUpdated(updated);
      setEditing(false);
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setTitle(post.title);
    setBody(post.body);
    setUserId(post.userId);
    setEditing(false);
    setErr('');
  }

  async function handleDelete() {
    if (!confirm(`Delete "${post.title}"?`)) return;
    try {
      await deletePost(post.id);
      onDeleted(post.id);
    } catch (e) {
      alert(e.message);
    }
  }

  if (editing) {
    return (
      <div style={s.card}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input style={s.editField} value={title} onChange={e => setTitle(e.target.value)} placeholder="Title" />
          <textarea style={{ ...s.editField, minHeight: 64, resize: 'vertical' }} value={body} onChange={e => setBody(e.target.value)} placeholder="Body" />
          <select style={s.select} value={userId} onChange={e => setUserId(e.target.value)}>
            {users.map(u => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
          {err && <span style={s.error}>{err}</span>}
          <div style={s.actions}>
            <button style={{ ...s.btn, ...s.saveBtn }} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button style={{ ...s.btn, ...s.cancelBtn }} onClick={handleCancel}>Cancel</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={s.card}>
      <div style={s.cardHeader}>
        <div style={{ flex: 1 }}>
          <div style={s.title}>#{post.id} {post.title}</div>
          <div style={s.meta}>by {author ? author.name : `User #${post.userId}`}</div>
          <div style={s.body}>{post.body}</div>
        </div>
        <div style={s.actions}>
          <button style={{ ...s.btn, ...s.editBtn }} onClick={() => setEditing(true)}>Edit</button>
          <button style={{ ...s.btn, ...s.deleteBtn }} onClick={handleDelete}>Delete</button>
        </div>
      </div>
    </div>
  );
}

export default function Posts() {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newTitle, setNewTitle] = useState('');
  const [newBody, setNewBody] = useState('');
  const [newUserId, setNewUserId] = useState('');
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const [p, u] = await Promise.all([listPosts(), listUsers()]);
      setPosts(p);
      setUsers(u);
      if (u.length > 0 && !newUserId) setNewUserId(String(u[0].id));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function handleCreate(e) {
    e.preventDefault();
    setCreating(true);
    setCreateErr('');
    try {
      const post = await createPost({ title: newTitle, body: newBody, userId: Number(newUserId) });
      setPosts(prev => [...prev, post]);
      setNewTitle('');
      setNewBody('');
    } catch (e) {
      setCreateErr(e.message);
    } finally {
      setCreating(false);
    }
  }

  function handleUpdated(updated) {
    setPosts(prev => prev.map(p => p.id === updated.id ? updated : p));
  }

  function handleDeleted(id) {
    setPosts(prev => prev.filter(p => p.id !== id));
  }

  return (
    <section style={s.section}>
      <h2 style={{ marginBottom: 12 }}>Posts</h2>

      {loading && <p style={{ color: '#666' }}>Loading posts…</p>}
      {error && <p style={s.error}>Error: {error}</p>}

      {!loading && !error && posts.length === 0 && (
        <p style={{ color: '#666' }}>No posts yet.</p>
      )}

      {posts.map(post => (
        <PostCard key={post.id} post={post} users={users} onUpdated={handleUpdated} onDeleted={handleDeleted} />
      ))}

      <form onSubmit={handleCreate} style={s.form}>
        <div style={s.formRow}>
          <input
            style={s.input}
            placeholder="Title"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            required
          />
          <select
            style={s.select}
            value={newUserId}
            onChange={e => setNewUserId(e.target.value)}
            required
          >
            {users.length === 0 && <option value="">Loading users…</option>}
            {users.map(u => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </div>
        <textarea
          style={s.textarea}
          placeholder="Post body…"
          value={newBody}
          onChange={e => setNewBody(e.target.value)}
          required
        />
        <button style={s.submitBtn} type="submit" disabled={creating || users.length === 0}>
          {creating ? 'Adding…' : 'Add Post'}
        </button>
        {createErr && <span style={s.error}>{createErr}</span>}
      </form>
    </section>
  );
}
