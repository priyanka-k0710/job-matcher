import React, { useState } from 'react'
import { matchResume } from './utils/api'
import ResultPanel from './components/ResultPanel'

const PLACEHOLDER_RESUME = `Java Developer with experience in Spring Boot, REST APIs, and PostgreSQL.
Skilled in Node.js, Express, TypeScript, and React frontend development.
Worked with JWT authentication, Git, GitHub, Postman, Docker, and AWS.
Familiar with NLP techniques: TF-IDF, semantic matching, prompt engineering.
DSA proficiency in Java, OOP, DBMS, and Operating Systems fundamentals.`

const PLACEHOLDER_JD = `We are looking for a Backend Developer proficient in Java and Spring Boot.
Must have experience with REST API design, PostgreSQL, and Docker.
Knowledge of microservices, JWT authentication, and cloud platforms (AWS/GCP) preferred.
Familiarity with Git, CI/CD pipelines, and Agile development practices is required.
NLP or machine learning experience is a plus.`

export default function App() {
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleMatch = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) {
      setError('Please fill in both fields before analysing.')
      return
    }
    setError('')
    setLoading(true)
    setResult(null)
    try {
      const data = await matchResume(resumeText, jobDescription)
      setResult(data)
    } catch (err) {
      setError('Could not reach the service. Please wait a moment and retry.')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setResumeText(''); setJobDescription(''); setResult(null); setError('')
  }

  return (
    <div style={{ minHeight: '100vh', padding: '32px 16px' }}>

      {/* Header */}
      <header style={{ textAlign: 'center', marginBottom: 40 }}>
        <p style={{
          fontSize: 12, letterSpacing: '0.2em', color: 'var(--accent)',
          textTransform: 'uppercase', marginBottom: 8
        }}>
          NLP • TF-IDF • Cosine Similarity
        </p>
        <h1 style={{
          fontSize: 'clamp(28px,5vw,48px)', fontWeight: 700, lineHeight: 1.1,
          background: 'linear-gradient(135deg,#fff 40%,var(--accent))',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
        }}>
          Job Matcher System
        </h1>
        <p style={{ color: 'var(--muted)', marginTop: 10, fontSize: 15 }}>
          Paste your resume &amp; job description — get an instant match score &amp; skill gap analysis.
        </p>
        <p style={{ color: 'var(--muted)', marginTop: 7, fontSize: 12 }}>
          For this portfolio demo, use the built-in synthetic samples; do not paste sensitive personal data.
        </p>
      </header>

      {/* Input Section */}
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>

          {/* Resume */}
          <div>
            <label style={labelStyle}>
              📄 Your Resume Text
              <button onClick={() => setResumeText(PLACEHOLDER_RESUME)} style={ghostBtn}>
                Load sample
              </button>
            </label>
            <textarea
              value={resumeText}
              onChange={e => setResumeText(e.target.value)}
              placeholder="Paste your resume text here..."
              style={textareaStyle}
              rows={12}
            />
            <p style={charCount}>{resumeText.length} chars</p>
          </div>

          {/* Job Description */}
          <div>
            <label style={labelStyle}>
              💼 Job Description
              <button onClick={() => setJobDescription(PLACEHOLDER_JD)} style={ghostBtn}>
                Load sample
              </button>
            </label>
            <textarea
              value={jobDescription}
              onChange={e => setJobDescription(e.target.value)}
              placeholder="Paste the job description here..."
              style={textareaStyle}
              rows={12}
            />
            <p style={charCount}>{jobDescription.length} chars</p>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: '#ff6b6b18', border: '1px solid #ff6b6b44',
            borderRadius: 8, padding: '12px 16px', marginBottom: 16,
            color: '#ff6b6b', fontSize: 14
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Buttons */}
        <div style={{ display: 'flex', gap: 12, marginBottom: 32 }}>
          <button onClick={handleMatch} disabled={loading} style={primaryBtn}>
            {loading ? '⏳ Analysing...' : '🔍 Analyse Match'}
          </button>
          {result && (
            <button onClick={handleReset} style={secondaryBtn}>
              ↺ Reset
            </button>
          )}
        </div>

        {/* Result */}
        {result && <ResultPanel result={result} />}
      </div>

      {/* Footer */}
      <footer style={{ textAlign: 'center', marginTop: 60, color: 'var(--muted)', fontSize: 13 }}>
        Built by <strong style={{ color: 'var(--text)' }}>Priyanka Kaushal</strong> · Java · NLP · TF-IDF · Spring Boot · React
      </footer>
    </div>
  )
}

// ── Inline styles ─────────────────────────────────────────────────────────────

const labelStyle = {
  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
  fontSize: 13, fontWeight: 600, color: 'var(--muted)',
  textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8
}

const ghostBtn = {
  background: 'transparent', border: '1px solid var(--border)',
  color: 'var(--muted)', borderRadius: 6, padding: '2px 10px',
  fontSize: 11, cursor: 'pointer',
  transition: 'border-color .2s',
}

const textareaStyle = {
  width: '100%', background: 'var(--surface)', border: '1px solid var(--border)',
  borderRadius: 10, padding: '14px 16px', color: 'var(--text)',
  fontSize: 13, lineHeight: 1.65,
  transition: 'border-color .2s',
  outline: 'none'
}

const charCount = { fontSize: 11, color: 'var(--muted)', marginTop: 4, textAlign: 'right' }

const primaryBtn = {
  background: 'linear-gradient(135deg, var(--accent), #8b82ff)',
  color: '#fff', border: 'none', borderRadius: 10,
  padding: '12px 32px', fontSize: 15, fontWeight: 600,
  boxShadow: '0 4px 16px rgba(108,99,255,.35)',
  transition: 'opacity .2s, transform .15s',
  opacity: 1
}

const secondaryBtn = {
  background: 'var(--surface)', color: 'var(--muted)',
  border: '1px solid var(--border)', borderRadius: 10,
  padding: '12px 24px', fontSize: 14, fontWeight: 500,
  transition: 'border-color .2s'
}