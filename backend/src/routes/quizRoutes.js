import express from 'express'
import { z } from 'zod'
import Quiz from '../models/Quiz.js'

const router = express.Router()

// Validation schema for creating a quiz
const Option = z.object({
  text: z.string().min(1),
  isCorrect: z.boolean().optional().default(false)
})
const Question = z.object({
  text: z.string().min(1),
  options: z.array(Option).min(2)
})
const QuizSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().default(''),
  timeLimitSeconds: z.number().nullable().optional(),
  perQuestionSeconds: z.number().nullable().optional(),
  questions: z.array(Question).min(1)
})

// GET /api/quizzes -> list all (lightweight)
router.get('/', async (_req, res) => {
  const list = await Quiz.find({}, { title: 1, description: 1 }).sort({ createdAt: -1 })
  res.json(list)
})

// POST /api/quizzes -> create quiz
router.post('/', async (req, res) => {
  try {
    const data = QuizSchema.parse(req.body)
    // Ensure each question has exactly one correct answer
    for (const q of data.questions) {
      const correctCount = q.options.filter(o => o.isCorrect).length
      if (correctCount !== 1) {
        return res.status(400).json({ error: 'Each question must have exactly one correct option' })
      }
    }
    const quiz = await Quiz.create(data)
    res.status(201).json({ id: quiz._id })
  } catch (e) {
    res.status(400).json({ error: e.message })
  }
})

// GET /api/quizzes/:id -> fetch quiz WITHOUT correct flags
router.get('/:id', async (req, res) => {
  const quiz = await Quiz.findById(req.params.id)
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' })
  // Sanitize: don't leak correctness before submission
  const sanitized = {
    id: quiz._id.toString(),
    title: quiz.title,
    description: quiz.description,
    timeLimitSeconds: quiz.timeLimitSeconds,
    perQuestionSeconds: quiz.perQuestionSeconds,
    questions: quiz.questions.map(q => ({
      text: q.text,
      options: q.options.map(o => ({ text: o.text }))
    }))
  }
  res.json(sanitized)
})

// POST /api/quizzes/:id/submit -> evaluate answers
// Body: { answers: [index], timeTakenSeconds?: number }
router.post('/:id/submit', async (req, res) => {
  const quiz = await Quiz.findById(req.params.id)
  if (!quiz) return res.status(404).json({ error: 'Quiz not found' })
  const answers = Array.isArray(req.body.answers) ? req.body.answers : []
  const review = []
  let score = 0

  quiz.questions.forEach((q, idx) => {
    const correctIndex = q.options.findIndex(o => o.isCorrect)
    const selectedIndex = Number.isInteger(answers[idx]) ? answers[idx] : -1
    const isCorrect = selectedIndex === correctIndex
    if (isCorrect) score += 1
    review.push({
      question: q.text,
      options: q.options.map(o => o.text),
      selectedIndex,
      correctIndex,
      isCorrect
    })
  })

  res.json({
    score,
    total: quiz.questions.length,
    percentage: Math.round((score / quiz.questions.length) * 100),
    review
  })
})

export default router
