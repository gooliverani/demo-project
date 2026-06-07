async function request(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

export function listUsers() {
  return request('/api/users');
}

export function getUser(id) {
  return request(`/api/users/${id}`);
}

export function createUser({ name, email }) {
  return request('/api/users', {
    method: 'POST',
    body: JSON.stringify({ name, email }),
  });
}

export function updateUser(id, body) {
  return request(`/api/users/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function deleteUser(id) {
  return request(`/api/users/${id}`, { method: 'DELETE' });
}

export function listPosts() {
  return request('/api/posts');
}

export function getPost(id) {
  return request(`/api/posts/${id}`);
}

export function createPost({ title, body, userId }) {
  return request('/api/posts', {
    method: 'POST',
    body: JSON.stringify({ title, body, userId }),
  });
}

export function updatePost(id, body) {
  return request(`/api/posts/${id}`, {
    method: 'PUT',
    body: JSON.stringify(body),
  });
}

export function deletePost(id) {
  return request(`/api/posts/${id}`, { method: 'DELETE' });
}
