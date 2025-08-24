import 'dotenv/config'
import express from 'express'
import mongoose from 'mongoose'
import cors from 'cors'
import quizRouter from './routes/quizRoutes.js'

const app = express()

// Basic CORS
const origin = process.env.CORS_ORIGIN || 'http://localhost:5173'
app.use(cors({ origin }))

app.use(express.json())

app.get('/', (_req, res) => {
  res.json({ ok: true, service: 'quiz-api' })
})

app.use('/api/quizzes', quizRouter)

const PORT = process.env.PORT || 4000
const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI in .env')
  process.exit(1)
}

mongoose
  .connect(MONGODB_URI, { dbName: 'quiz_app' })
  .then(() => {
    console.log('✅ MongoDB connected')
    app.listen(PORT, () => console.log(`🟢 API on http://localhost:${PORT}`))
  })
  .catch((err) => {
    console.error('Mongo connection error:', err.message)
    process.exit(1)
  })
