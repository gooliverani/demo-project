import { Router } from 'express'
import { posts, users, nextId } from '../store.js'

const router = Router()

router.get('/', (req, res) => {
  res.json(posts)
})

router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10)
  const post = posts.find(p => p.id === id)
  if (!post) return res.status(404).json({ error: `Post ${id} not found` })
  res.json(post)
})

router.post('/', (req, res) => {
  const { title, body, userId } = req.body
  if (!title || !body) {
    return res.status(400).json({ error: 'title and body are required' })
  }
  const parsedUserId = parseInt(userId, 10)
  if (!users.find(u => u.id === parsedUserId)) {
    return res.status(400).json({ error: `User ${userId} not found` })
  }
  const post = { id: nextId(posts), title, body, userId: parsedUserId }
  posts.push(post)
  res.status(201).json(post)
})

router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10)
  const index = posts.findIndex(p => p.id === id)
  if (index === -1) return res.status(404).json({ error: `Post ${id} not found` })
  const { title, body, userId } = req.body
  if (title !== undefined) posts[index].title = title
  if (body !== undefined) posts[index].body = body
  if (userId !== undefined) {
    const parsedUserId = parseInt(userId, 10)
    if (!users.find(u => u.id === parsedUserId)) {
      return res.status(400).json({ error: `User ${userId} not found` })
    }
    posts[index].userId = parsedUserId
  }
  res.json(posts[index])
})

router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10)
  const index = posts.findIndex(p => p.id === id)
  if (index === -1) return res.status(404).json({ error: `Post ${id} not found` })
  posts.splice(index, 1)
  res.status(204).send()
})

export default router
