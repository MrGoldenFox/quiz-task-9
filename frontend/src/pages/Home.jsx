import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'

const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL })

export default function Home() {
  const [quizzes, setQuizzes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get('/api/quizzes')
        setQuizzes(res.data)
      } catch (e) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Available Quizzes</h1>
          <p className="text-slate-500">Pick one and start the timer.</p>
        </div>
      </div>

      {loading && <div className="card">Loading…</div>}
      {error && <div className="card text-red-600">{error}</div>}
      {!loading && !error && (
        <div className="grid sm:grid-cols-2 gap-4">
          {quizzes.map(q => (
            <article key={q._id} className="card">
              <h3 className="text-xl font-medium">{q.title}</h3>
              <p className="text-slate-600 mt-1 mb-4 line-clamp-2">{q.description}</p>
              <Link to={`/quiz/${q._id || q.id}`} className="btn btn-primary">Start</Link>
            </article>
          ))}
          {quizzes.length === 0 && <div className="card">No quizzes yet. Ask the admin to seed the DB.</div>}
        </div>
      )}
    </div>
  )
}
