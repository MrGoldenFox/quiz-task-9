import mongoose from 'mongoose'

const OptionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  isCorrect: { type: Boolean, default: false }
}, { _id: false })

const QuestionSchema = new mongoose.Schema({
  text: { type: String, required: true },
  options: { type: [OptionSchema], validate: v => Array.isArray(v) && v.length >= 2 }
}, { _id: false })

const QuizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  timeLimitSeconds: { type: Number, default: null },       // Whole quiz timer
  perQuestionSeconds: { type: Number, default: null },     // Or per-question timer
  questions: { type: [QuestionSchema], required: true }
}, { timestamps: true })

export default mongoose.model('Quiz', QuizSchema)
