import Quiz from './models/Quiz.js'
import mongoose from 'mongoose'
import 'dotenv/config'

const uri = process.env.MONGODB_URI
if (!uri) throw new Error('Missing MONGODB_URI')

await mongoose.connect(uri, { dbName: 'quiz_app' })
console.log('Connected. Seeding sample quiz if empty…')

const count = await Quiz.countDocuments()
if (count === 0) {
  await Quiz.create({
    title: 'JavaScript Fundamentals',
    description: 'A quick quiz on core JS concepts.',
    timeLimitSeconds: 300,
    perQuestionSeconds: null,
    questions: [
      {
        text: 'Which method converts a JSON string to an object?',
        options: [
          { text: 'JSON.stringify()', isCorrect: false },
          { text: 'JSON.parse()', isCorrect: true },
          { text: 'Object.fromJSON()', isCorrect: false },
          { text: 'toObject()', isCorrect: false }
        ]
      },
      {
        text: 'What is the result of typeof null?',
        options: [
          { text: 'null', isCorrect: false },
          { text: 'object', isCorrect: true },
          { text: 'undefined', isCorrect: false },
          { text: 'boolean', isCorrect: false }
        ]
      },
      {
        text: 'Which keyword declares a block-scoped variable?',
        options: [
          { text: 'var', isCorrect: false },
          { text: 'let', isCorrect: true },
          { text: 'def', isCorrect: false },
          { text: 'const', isCorrect: false }
        ]
      },
      {
        text: 'Which array method creates a new array with elements that pass a test?',
        options: [
          { text: 'map()', isCorrect: false },
          { text: 'forEach()', isCorrect: false },
          { text: 'filter()', isCorrect: true },
          { text: 'reduce()', isCorrect: false }
        ]
      },
      {
        text: 'How do you create a Promise?',
        options: [
          { text: 'new Promise((res, rej) => { … })', isCorrect: true },
          { text: 'Promise()', isCorrect: false },
          { text: 'createPromise()', isCorrect: false },
          { text: 'promise.new()', isCorrect: false }
        ]
      }
    ]
  })
  console.log('✅ Seeded sample quiz.')
} else {
  console.log(`Already have ${count} quiz(es). Skipping.`)
}

await mongoose.disconnect()
console.log('Done.')
