import React, { useEffect, useMemo, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL })

function Timer({ seconds, onTick, onEnd, running }) {
  const [left, setLeft] = useState(seconds)

  useEffect(() => { setLeft(seconds) }, [seconds])

  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      setLeft(prev => {
        const next = prev - 1
        onTick?.(next)
        if (next <= 0) {
          clearInterval(id)
          onEnd?.()
          return 0
        }
        return next
      })
    }, 1000)
    return () => clearInterval(id)
  }, [running, onTick, onEnd])

  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')

  return (
    <div className="flex items-center gap-2">
      <span className="badge">⏱ {mm}:{ss}</span>
      <div className="w-48 bg-slate-200 h-2 rounded overflow-hidden">
        <div className="h-2 bg-indigo-600" style={{ width: `${(left / seconds) * 100}%` }} />
      </div>
    </div>
  )
}

export default function QuizPage() {
  const { id } = useParams()
  const [quiz, setQuiz] = useState(null)
  const [idx, setIdx] = useState(0)
  const [answers, setAnswers] = useState([]) // indices per question
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [running, setRunning] = useState(false)

  // Timers
  const totalSeconds = quiz?.timeLimitSeconds ?? null
  const perQSeconds = quiz?.perQuestionSeconds ?? null
  const seconds = perQSeconds ? perQSeconds : (totalSeconds || 0)

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/api/quizzes/${id}`)
        setQuiz(res.data)
        setAnswers(Array(res.data.questions.length).fill(-1))
        setRunning(true)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    })()
  }, [id])

  // Auto submit when end of full-quiz timer
  const handleTotalEnd = async () => {
    if (!perQSeconds) await submit()
  }

  // Auto next when end of per-question timer
  const handlePerQEnd = async () => {
    if (perQSeconds) {
      if (idx < quiz.questions.length - 1) {
        setIdx(i => i + 1)
      } else {
        await submit()
      }
    }
  }

  const selectOption = (qIndex, optIndex) => {
    setAnswers(prev => {
      const next = [...prev]
      next[qIndex] = optIndex
      return next
    })
  }

  const submit = async () => {
    try {
      const res = await api.post(`/api/quizzes/${id}/submit`, { answers })
      setResult(res.data)
      setRunning(false)
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (e) {
      setError(e.message)
    }
  }

  const move = (d) => {
    setIdx(i => Math.min(Math.max(0, i + d), quiz.questions.length - 1))
  }

  useEffect(() => {
    // Reset per-question timer whenever idx changes
    // The <Timer> component resets itself when "seconds" prop changes; to force reset we can toggle "running".
    if (perQSeconds) {
      setRunning(false)
      setTimeout(() => setRunning(true), 10)
    }
  }, [idx, perQSeconds])

  if (loading) return <div className="card">Loading…</div>
  if (error) return <div className="card text-red-600">{error}</div>
  if (!quiz) return null

  if (result) {
    return (
      <div className="space-y-6">
        <div className="card">
          <h1 className="text-2xl font-semibold mb-2">{quiz.title}</h1>
          <p className="text-slate-600 mb-4">{quiz.description}</p>
          <div className="flex items-center gap-4">
            <div className="text-3xl font-bold">{result.score} / {result.total}</div>
            <div className="badge">{result.percentage}%</div>
          </div>
          <Link to="/" className="btn mt-4">Back to list</Link>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">Review</h2>
          <ol className="space-y-4 list-decimal pl-5">
            {result.review.map((r, i) => (
              <li key={i} className="border rounded-lg p-4">
                <div className="font-medium mb-2">{r.question}</div>
                <ul className="space-y-2">
                  {r.options.map((opt, j) => {
                    const chosen = r.selectedIndex === j
                    const correct = r.correctIndex === j
                    let cls = 'border rounded p-2'
                    if (correct) cls += ' border-emerald-500 bg-emerald-50'
                    if (chosen && !correct) cls += ' border-rose-400 bg-rose-50'
                    if (chosen) cls += ' font-medium'
                    return <li key={j} className={cls}>{opt}</li>
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </div>
      </div>
    )
  }

  const q = quiz.questions[idx]
  const answeredCount = answers.filter(a => a >= 0).length

  return (
    <div className="space-y-6">
      <div className="card flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{quiz.title}</h1>
          <p className="text-slate-600">Question {idx + 1} / {quiz.questions.length} • Answered {answeredCount}</p>
        </div>
        {seconds ? (
          <Timer
            key={perQSeconds ? `q-${idx}` : 'total'}
            seconds={seconds}
            running={running}
            onEnd={perQSeconds ? handlePerQEnd : handleTotalEnd}
          />
        ) : (
          <span className="badge">No timer</span>
        )}
      </div>

      <article className="card">
        <div className="text-lg font-medium mb-4">{q.text}</div>
        <ul className="grid gap-3">
          {q.options.map((o, j) => (
            <li key={j}>
              <button
                className={'w-full text-left px-4 py-3 rounded-lg border ' + (answers[idx] === j ? 'border-indigo-600 bg-indigo-50' : 'hover:bg-slate-50')}
                onClick={() => selectOption(idx, j)}
              >
                {o.text}
              </button>
            </li>
          ))}
        </ul>

        <div className="flex items-center justify-between mt-6">
          <div className="space-x-2">
            <button className="btn" onClick={() => move(-1)} disabled={idx === 0}>Prev</button>
            <button className="btn" onClick={() => move(1)} disabled={idx === quiz.questions.length - 1}>Next</button>
          </div>
          <button className="btn btn-primary" onClick={submit}>Submit</button>
        </div>
      </article>
    </div>
  )
}
