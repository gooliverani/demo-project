import express from 'express'
import cors from 'cors'
import { fileURLToPath } from 'url'
import usersRouter from './routes/users.js'
import postsRouter from './routes/posts.js'

const app = express()

app.use(cors())
app.use(express.json())

app.get('/api/health', (req, res) => {
  res.json({ ok: true })
})

app.use('/api/users', usersRouter)
app.use('/api/posts', postsRouter)

const isMain = process.argv[1] === fileURLToPath(import.meta.url)
if (isMain) {
  app.listen(3001, () => console.log('API on http://localhost:3001'))
}

export default app
