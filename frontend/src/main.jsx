import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import Home from './pages/Home.jsx'
import QuizPage from './pages/QuizPage.jsx'
import './index.css'

function Layout({ children }) {
  return (
    <div>
      <header className="bg-white border-b">
        <div className="container py-4 flex items-center justify-between">
          <Link to="/" className="font-semibold text-lg">📝 Quiz App</Link>
          <a href="https://github.com" className="text-sm text-slate-500">Demo</a>
        </div>
      </header>
      <main className="container py-8">{children}</main>
      <footer className="container py-8 text-center text-slate-400 text-sm">Built with React + Express</footer>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout><Home /></Layout>} />
        <Route path="/quiz/:id" element={<Layout><QuizPage /></Layout>} />
      </Routes>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(<App />)
