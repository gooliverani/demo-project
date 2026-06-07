import { Router } from 'express'
import { users, nextId } from '../store.js'

const router = Router()

router.get('/', (req, res) => {
  res.json(users)
})

router.get('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10)
  const user = users.find(u => u.id === id)
  if (!user) return res.status(404).json({ error: `User ${id} not found` })
  res.json(user)
})

router.post('/', (req, res) => {
  const { name, email } = req.body
  if (!name || !email) {
    return res.status(400).json({ error: 'name and email are required' })
  }
  const user = { id: nextId(users), name, email }
  users.push(user)
  res.status(201).json(user)
})

router.put('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10)
  const index = users.findIndex(u => u.id === id)
  if (index === -1) return res.status(404).json({ error: `User ${id} not found` })
  const { name, email } = req.body
  if (name !== undefined) users[index].name = name
  if (email !== undefined) users[index].email = email
  res.json(users[index])
})

router.delete('/:id', (req, res) => {
  const id = parseInt(req.params.id, 10)
  const index = users.findIndex(u => u.id === id)
  if (index === -1) return res.status(404).json({ error: `User ${id} not found` })
  users.splice(index, 1)
  res.status(204).send()
})

export default router
