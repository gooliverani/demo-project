import request from 'supertest'
import app from '../src/api/server.js'

// Store is in-memory and shared. Reads use seeded data; destructive tests
// create their own records or target records created earlier in this file.

describe('GET /api/posts', () => {
  it('returns 200 and all 4 seeded posts', async () => {
    const res = await request(app).get('/api/posts')
    expect(res.status).toBe(200)
    expect(Array.isArray(res.body)).toBe(true)
    expect(res.body.length).toBeGreaterThanOrEqual(4)
  })
})

describe('GET /api/posts/:id', () => {
  it('returns "Getting Started with Node" with userId 1 for id 1', async () => {
    const res = await request(app).get('/api/posts/1')
    expect(res.status).toBe(200)
    expect(res.body.id).toBe(1)
    expect(res.body.title).toBe('Getting Started with Node')
    expect(res.body.userId).toBe(1)
  })

  it('returns 404 for a non-existent post id', async () => {
    const res = await request(app).get('/api/posts/9999')
    expect(res.status).toBe(404)
    expect(res.body).toHaveProperty('error')
  })
})

describe('POST /api/posts', () => {
  it('returns 400 when body field is missing', async () => {
    const res = await request(app)
      .post('/api/posts')
      .send({ title: 'No Body Post', userId: 1 })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('returns 400 when title is missing', async () => {
    const res = await request(app)
      .post('/api/posts')
      .send({ body: 'No title here', userId: 1 })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('returns 400 when userId does not exist', async () => {
    const res = await request(app)
      .post('/api/posts')
      .send({ title: 'Orphan Post', body: 'Body text here', userId: 9999 })
    expect(res.status).toBe(400)
    expect(res.body).toHaveProperty('error')
  })

  it('creates a post with valid data and returns 201 with the new post', async () => {
    const payload = {
      title: 'New Test Post',
      body: 'This is the post body.',
      userId: 1,
    }
    const res = await request(app).post('/api/posts').send(payload)
    expect(res.status).toBe(201)
    expect(res.body).toHaveProperty('id')
    expect(res.body.title).toBe('New Test Post')
    expect(res.body.body).toBe('This is the post body.')
    expect(res.body.userId).toBe(1)
  })
})

describe('DELETE /api/posts/:id', () => {
  it('returns 204 and the post is gone afterward', async () => {
    // Create a dedicated post to delete
    const created = await request(app)
      .post('/api/posts')
      .send({ title: 'Post To Delete', body: 'Will be deleted.', userId: 1 })
    const id = created.body.id

    const deleteRes = await request(app).delete(`/api/posts/${id}`)
    expect(deleteRes.status).toBe(204)

    const getRes = await request(app).get(`/api/posts/${id}`)
    expect(getRes.status).toBe(404)
  })

  it('returns 404 when deleting a non-existent post', async () => {
    const res = await request(app).delete('/api/posts/9999')
    expect(res.status).toBe(404)
  })
})
