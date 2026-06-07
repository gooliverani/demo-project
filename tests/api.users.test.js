import request from 'supertest'
import app from '../src/api/server.js'

// The store is in-memory and shared for the whole file.
// Tests run in declaration order. We rely on seeded data for reads,
// then create/update/delete in later tests so earlier assertions stay clean.

describe('GET /api/users', () => {
  it('returns 200 and all 3 seeded users', async () => {
    const res = await request(app).get('/api/users')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body.length).toBeGreaterThanOrEqual(3)
  })
})

describe('GET /api/users/:id', () => {
  it('returns Alice Chen for id 1', async () => {
    const res = await request(app).get('/api/users/1')
    expect(res.status).toBe(200)
    expect(res.body.id).toBe(1)
    expect(res.body.name).toBe('Alice Chen')
    expect(res.body.email).toBe('alice@example.com')
  })

  it('returns 404 for a non-existent id', async () => {
    const res = await request(app).get('/api/users/9999')
    expect(res.status).toBe(404)
    expect(res.body).toHaveProperty('error')
  })
})

describe('POST /api/users', () => {
  it('returns 400 when email is missing', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ name: 'No Email' })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('returns 400 when name is missing', async () => {
    const res = await request(app)
      .post('/api/users')
      .send({ email: 'noname@example.com' })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('creates a user and returns 201 with the new user including an id', async () => {
    const payload = { name: 'Diana Prince', email: 'diana@example.com' }
    const res = await request(app).post('/api/users').send(payload)
    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('id')
    expect(res.body.name).toBe('Diana Prince')
    expect(res.body.email).toBe('diana@example.com')
  })

  it('newly created user appears in GET /api/users', async () => {
    const list = await request(app).get('/api/users')
    const names = list.body.map(u => u.name)
    expect(names).toContain('Diana Prince')
  })
})

describe('PUT /api/users/:id', () => {
  it('updates a field and returns 200 with the updated user', async () => {
    const res = await request(app)
      .put('/api/users/2')
      .send({ name: 'Robert Martinez' })
    expect(res.status).toBe(200)
    expect(res.body.id).toBe(2)
    expect(res.body.name).toBe('Robert Martinez')
    // email should be unchanged
    expect(res.body.email).toBe('bob@example.com')
  })

  it('returns 404 when updating a non-existent user', async () => {
    const res = await request(app)
      .put('/api/users/9999')
      .send({ name: 'Ghost' })
    expect(res.status).toBe(404)
    expect(res.body).toHaveProperty('error')
  })
})

describe('DELETE /api/users/:id', () => {
  it('returns 204 and the user is gone afterward', async () => {
    // First create a user to delete so we do not disturb seeded data used above
    const created = await request(app)
      .post('/api/users')
      .send({ name: 'Temp User', email: 'temp@example.com' })
    const id = created.body.id

    const deleteRes = await request(app).delete(`/api/users/${id}`)
    expect(deleteRes.status).toBe(204)

    const getRes = await request(app).get(`/api/users/${id}`)
    expect(getRes.status).toBe(404)
  })

  it('returns 404 when deleting a non-existent user', async () => {
    const res = await request(app).delete('/api/users/9999')
    expect(res.status).toBe(404)
  })
})
