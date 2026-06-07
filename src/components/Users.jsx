import { useState, useEffect } from 'react';
import { listUsers, createUser, updateUser, deleteUser } from './api.js';

const s = {
  section: { marginBottom: 40 },
  card: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '10px 14px', marginBottom: 8, borderRadius: 6,
    background: '#f8f9fa', border: '1px solid #e9ecef',
  },
  cardInfo: { flex: 1 },
  name: { fontWeight: 600, marginBottom: 2 },
  email: { fontSize: 13, color: '#666' },
  actions: { display: 'flex', gap: 8 },
  btn: { padding: '5px 12px', borderRadius: 4, border: 'none', cursor: 'pointer', fontSize: 13 },
  editBtn: { background: '#0d6efd', color: '#fff' },
  deleteBtn: { background: '#dc3545', color: '#fff' },
  saveBtn: { background: '#198754', color: '#fff' },
  cancelBtn: { background: '#6c757d', color: '#fff' },
  form: {
    display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 16,
    padding: 14, background: '#f8f9fa', borderRadius: 6, border: '1px solid #e9ecef',
  },
  input: { padding: '6px 10px', borderRadius: 4, border: '1px solid #ced4da', fontSize: 14, flex: 1, minWidth: 140 },
  submitBtn: { padding: '6px 16px', borderRadius: 4, border: 'none', cursor: 'pointer', background: '#0d6efd', color: '#fff', fontSize: 14 },
  error: { color: '#dc3545', margin: '8px 0', fontSize: 14 },
  editRow: {
    display: 'flex', alignItems: 'center', gap: 8, flex: 1, flexWrap: 'wrap',
  },
};

function UserCard({ user, onUpdated, onDeleted }) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  async function handleSave() {
    setSaving(true);
    setErr('');
    try {
      const updated = await updateUser(user.id, { name, email });
      onUpdated(updated);
      setEditing(false);
    } catch (e) {
      setErr(e.message);
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    setName(user.name);
    setEmail(user.email);
    setEditing(false);
    setErr('');
  }

  async function handleDelete() {
    if (!confirm(`Delete ${user.name}?`)) return;
    try {
      await deleteUser(user.id);
      onDeleted(user.id);
    } catch (e) {
      alert(e.message);
    }
  }

  return (
    <div style={s.card}>
      {editing ? (
        <>
          <div style={s.editRow}>
            <input style={s.input} value={name} onChange={e => setName(e.target.value)} placeholder="Name" />
            <input style={s.input} value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
            {err && <span style={s.error}>{err}</span>}
          </div>
          <div style={s.actions}>
            <button style={{ ...s.btn, ...s.saveBtn }} onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            <button style={{ ...s.btn, ...s.cancelBtn }} onClick={handleCancel}>Cancel</button>
          </div>
        </>
      ) : (
        <>
          <div style={s.cardInfo}>
            <div style={s.name}>#{user.id} {user.name}</div>
            <div style={s.email}>{user.email}</div>
          </div>
          <div style={s.actions}>
            <button style={{ ...s.btn, ...s.editBtn }} onClick={() => setEditing(true)}>Edit</button>
            <button style={{ ...s.btn, ...s.deleteBtn }} onClick={handleDelete}>Delete</button>
          </div>
        </>
      )}
    </div>
  );
}

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      setUsers(await listUsers());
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
      const user = await createUser({ name: newName, email: newEmail });
      setUsers(prev => [...prev, user]);
      setNewName('');
      setNewEmail('');
    } catch (e) {
      setCreateErr(e.message);
    } finally {
      setCreating(false);
    }
  }

  function handleUpdated(updated) {
    setUsers(prev => prev.map(u => u.id === updated.id ? updated : u));
  }

  function handleDeleted(id) {
    setUsers(prev => prev.filter(u => u.id !== id));
  }

  return (
    <section style={s.section}>
      <h2 style={{ marginBottom: 12 }}>Users</h2>

      {loading && <p style={{ color: '#666' }}>Loading users…</p>}
      {error && <p style={s.error}>Error: {error}</p>}

      {!loading && !error && users.length === 0 && (
        <p style={{ color: '#666' }}>No users yet.</p>
      )}

      {users.map(user => (
        <UserCard key={user.id} user={user} onUpdated={handleUpdated} onDeleted={handleDeleted} />
      ))}

      <form onSubmit={handleCreate} style={s.form}>
        <input
          style={s.input}
          placeholder="Name"
          value={newName}
          onChange={e => setNewName(e.target.value)}
          required
        />
        <input
          style={s.input}
          type="email"
          placeholder="Email"
          value={newEmail}
          onChange={e => setNewEmail(e.target.value)}
          required
        />
        <button style={s.submitBtn} type="submit" disabled={creating}>
          {creating ? 'Adding…' : 'Add User'}
        </button>
        {createErr && <span style={{ ...s.error, width: '100%' }}>{createErr}</span>}
      </form>
    </section>
  );
}
