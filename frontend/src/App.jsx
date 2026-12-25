import React, { useRef, useState } from 'react'
import { matchResume } from './utils/api'
import ResultPanel from './components/ResultPanel'
import { extractResume, MAX_TEXT_CHARS } from './utils/resumeExtraction'
import './App.css'

const SAMPLE_RESUME = `Full-stack developer with Java, Spring Boot, React, SQL and PostgreSQL experience.
Built REST APIs with input validation and unit tests. Created reusable React components and handled API errors.
Used Git and GitHub for version control and worked with JSON data.`
const SAMPLE_JOB = `Backend developer: Java, Spring Boot, REST API design, PostgreSQL and SQL.
Experience building Java services and testing APIs is essential.
Docker is useful for container deployment. Docker and Kubernetes experience is preferred.
Git proficiency and AWS cloud deployment knowledge are desirable.`

export default function App() {
  const [resumeText, setResumeText] = useState('')
  const [jobDescription, setJobDescription] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [extracting, setExtracting] = useState(false)
  const [error, setError] = useState('')
  const [fileStatus, setFileStatus] = useState('')
  const [fileError, setFileError] = useState('')
  const fileInput = useRef(null)
  const resultRef = useRef(null)
  const busy = loading || extracting

  const clearAnalysis = () => { setResult(null); setError('') }
  const changeResume = (value) => { setResumeText(value); setFileStatus(''); setFileError(''); clearAnalysis() }
  const changeJob = (value) => { setJobDescription(value); clearAnalysis() }
  const loadSamples = () => {
    setResumeText(SAMPLE_RESUME); setJobDescription(SAMPLE_JOB); setFileStatus('Synthetic example loaded'); setFileError(''); clearAnalysis()
  }
  const importFile = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setExtracting(true)
    setFileStatus(''); setFileError('')
    try {
      const text = await extractResume(file)
      setResumeText(text); setFileStatus(`${file.name}: editable text extracted (${text.length.toLocaleString()} characters).`)
      clearAnalysis()
    } catch (e) { setFileError(e.isResumeError ? e.message : 'Could not extract this file. Try plain text or an unlocked document.') }
    finally { setExtracting(false) }
  }
  const reset = () => {
    setResumeText(''); setJobDescription(''); setFileStatus(''); setFileError(''); clearAnalysis()
  }
  const analyze = async () => {
    if (!resumeText.trim() || !jobDescription.trim()) {
      setError('Please add both resume text and the job description before analyzing.'); return
    }
    if (resumeText.length > MAX_TEXT_CHARS || jobDescription.length > MAX_TEXT_CHARS) {
      setError('Each input must be 30,000 characters or fewer.'); return
    }
    setLoading(true); setError(''); setResult(null)
    try {
      const data = await matchResume(resumeText, jobDescription)
      setResult(data)
      requestAnimationFrame(() => resultRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    } catch (e) {
      setError(e.response?.status === 413 ? 'The input is too long. Shorten it and try again.' : 'Could not reach the matcher service. Please wait a moment and retry.')
    } finally { setLoading(false) }
  }

  return (
    <div className="app-shell">
      <nav className="topbar" aria-label="Portfolio demo">
        <a className="wordmark" href="#top"><span className="wordmark-icon" aria-hidden="true">JM</span><span>Job Matcher <small>WORKSPACE</small></span></a>
        <span className="system-badge"><span aria-hidden="true" className="status-dot"/> Java + React</span>
      </nav>
      <main id="top" className="workspace">
        <section className="hero">
          <div className="eyebrow"><span className="eyebrow-line"/> RESUME INTELLIGENCE / PORTFOLIO DEMO</div>
          <div className="hero-grid"><div><h1>Find the fit.<br/><span>Understand the gaps.</span></h1>
            <p>Compare a resume with a role using TF-IDF, cosine similarity and recognized skills. Understand what drives the score and what to improve next.</p></div>
            <div className="hero-side"><span className="mini-label">READY TO EXPLORE?</span><button type="button" className="sample-cta" onClick={loadSamples} disabled={busy}>Load sample data <span aria-hidden="true">↗</span></button><small>No personal resume needed.</small></div></div>
          <div className="method-strip"><span><strong>01</strong> Import or paste</span><span><strong>02</strong> Compare evidence</span><span><strong>03</strong> Plan improvements</span></div>
        </section>

        <section className="input-area" aria-labelledby="inputs-title">
          <div className="section-heading"><div><span className="eyebrow">STEP 01 / INPUTS</span><h2 id="inputs-title">Prepare your comparison</h2></div><button className="text-btn" type="button" onClick={reset} disabled={busy}>Reset all</button></div>
          <div className="input-grid">
            <article className="panel input-panel">
              <div className="panel-heading"><div className="panel-index">01</div><div><label htmlFor="resume">Resume text</label><p>Import a document or paste editable text below.</p></div></div>
              <div className="upload-row">
                <input ref={fileInput} type="file" accept=".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain" className="visually-hidden" aria-label="Upload resume file" onChange={importFile} disabled={busy}/>
                <button type="button" className="outline-btn" onClick={() => fileInput.current?.click()} disabled={busy}>{extracting ? 'Extracting text…' : '↑ Import resume'}</button>
                <span>PDF · DOCX · TXT · ≤ 3 MB</span>
              </div>
              <p className="privacy-note">Your file is parsed in this browser. Only the text you review is sent when you analyze; this demo does not save it. Use synthetic or redacted text.</p>
              {fileStatus && <p className="file-status" role="status">✓ {fileStatus}</p>}
              {fileError && <p className="file-error" role="alert">{fileError}</p>}
              <textarea id="resume" value={resumeText} onChange={e => changeResume(e.target.value)} placeholder="Paste resume text here…" maxLength={MAX_TEXT_CHARS} disabled={busy} rows={10}/>
              <div className="input-foot"><button className="text-btn" type="button" onClick={() => changeResume(SAMPLE_RESUME)} disabled={busy}>Load resume sample</button><small>{resumeText.length.toLocaleString()} / 30,000</small></div>
            </article>
            <article className="panel input-panel">
              <div className="panel-heading"><div className="panel-index">02</div><div><label htmlFor="job">Job description</label><p>Paste the job responsibilities and requirements.</p></div></div>
              <div className="job-tip"><strong>Tip</strong> A complete description helps identify meaningful keyword and skill gaps.</div>
              <textarea id="job" value={jobDescription} onChange={e => changeJob(e.target.value)} placeholder="Paste the job description here…" maxLength={MAX_TEXT_CHARS} disabled={busy} rows={10}/>
              <div className="input-foot"><button className="text-btn" type="button" onClick={() => changeJob(SAMPLE_JOB)} disabled={busy}>Load job sample</button><small>{jobDescription.length.toLocaleString()} / 30,000</small></div>
            </article>
          </div>
          {error && <p className="analysis-error" role="alert">{error}</p>}
          <div className="action-bar"><div><strong>Ready to compare?</strong><p>Scores are heuristic guidance, not a hiring decision or LLM prediction.</p></div><button className="primary-btn" onClick={analyze} type="button" disabled={busy}>{loading ? 'Analyzing…' : 'Analyze match'} <span aria-hidden="true">→</span></button></div>
        </section>
        {result && <div ref={resultRef} className="results-anchor"><ResultPanel result={result}/></div>}
      </main>
      <footer className="footer"><span>Job Matcher · Priyanka Kaushal</span><span>Java / Spring Boot / React / TF-IDF · Portfolio demo</span></footer>
    </div>
  )
}
