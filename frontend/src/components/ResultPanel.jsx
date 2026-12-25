import React, { useState } from 'react'
import ScoreRing from './ScoreRing'

const readable = (v) => Number(v ?? 0).toFixed(2)
const displaySkill = (skill) => ({ aws: 'AWS', sql: 'SQL', api: 'API', rest: 'REST', jwt: 'JWT', nlp: 'NLP', rag: 'RAG', llm: 'LLM', postgresql: 'PostgreSQL', mysql: 'MySQL', javascript: 'JavaScript', typescript: 'TypeScript' }[skill] || skill.charAt(0).toUpperCase() + skill.slice(1))
function SkillPill({ skill, kind, count }) {
  return <span className={`skill-pill ${kind}`} title={count ? `${count} occurrence${count > 1 ? 's' : ''} in your resume` : undefined}>{displaySkill(skill)}{count > 0 && <small>{count}×</small>}</span>
}
function Meter({ label, percent, points, max, color, description }) {
  return <div className="meter"><div className="meter-head"><h4>{label}</h4><span><strong>{readable(points)}</strong> / {max} pts</span></div><div className="meter-track"><span className={color} style={{ width: `${Math.min(100, Math.max(0, percent ?? 0))}%` }}/></div><p>{readable(percent)}% {description}</p></div>
}
function exportReport(result) {
  const score = result.scoreBreakdown || {}
  const lines = ['JOB MATCHER — MATCH REPORT', 'Heuristic text and skill comparison; not a hiring decision.', '', `Overall score: ${readable(result.matchPercentage)}% (${result.matchLevel})`, `TF-IDF text contribution: ${readable(score.textContribution)}/60 points`, `Skill-overlap contribution: ${readable(score.skillContribution)}/40 points`, '', 'Matched skills: ' + (result.matchedSkills.join(', ') || 'None'), 'Missing recognized skills: ' + (result.missingSkills.join(', ') || 'None'), '', 'Suggested learning steps (only claim experience you actually have):', ...(result.skillGapDetails || []).map(d => `- ${displaySkill(d.skill)} (${d.jobOccurrences} JD occurrence${d.jobOccurrences === 1 ? '' : 's'}): ${d.action}`), '', 'No original resume or job description included in this file.']
  const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }))
  const link = document.createElement('a'); link.href = url; link.download = 'job-matcher-report.txt'; document.body.appendChild(link); link.click(); link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000)
}
export default function ResultPanel({ result }) {
  const [allGaps, setAllGaps] = useState(false)
  const score = result.scoreBreakdown || {}
  const gaps = result.skillGapDetails || []
  const visibleGaps = allGaps ? gaps : gaps.slice(0, 5)
  const keywords = Object.entries(result.topJobTermsTfIdf || {})
  const maxKeyword = Math.max(...keywords.map(([, value]) => value), 0.0001)
  return (
    <section className="results" aria-labelledby="results-title">
      <div className="section-heading"><div><span className="eyebrow">STEP 02 / EXPLAINABLE RESULTS</span><h2 id="results-title">Your role match</h2></div><button className="outline-btn" type="button" onClick={() => exportReport(result)}>↓ Download report</button></div>
      <div className="panel overview-grid">
        <div className="score-panel"><ScoreRing percentage={result.matchPercentage} level={result.matchLevel}/><p className="exact-score">{readable(result.matchPercentage)}% overall match</p><p className="score-caption">Compare evidence, not candidate ability.</p></div>
        <div className="breakdown"><h3>How the score was calculated</h3><p>60% text similarity + 40% recognized job-skill coverage. Same documented TF-IDF formula, now transparent.</p>
          <Meter label="TF-IDF & cosine similarity" percent={score.textSimilarityPercent} points={score.textContribution} max={60} color="meter-purple" description="text-vector similarity"/>
          <Meter label="Recognized skill coverage" percent={score.skillCoveragePercent} points={score.skillContribution} max={40} color="meter-mint" description={`coverage (${score.matchedJobSkills ?? 0} of ${score.recognizedJobSkills ?? 0} recognized job skills)`}/>
          {score.recognizedJobSkills === 0 && <p className="notice">No skills from the vocabulary were identified in this description; the original formula gives skill coverage zero points.</p>}
          <small className="method-note">Displayed components are rounded independently. Vocabulary and exact-token matching have limitations; results are not semantic AI.</small>
        </div>
      </div>
      <div className="skill-grid"><article className="panel skill-card"><span className="eyebrow positive">RECOGNIZED RESUME EVIDENCE</span><h3>Matched skills <small>{result.matchedSkills.length}</small></h3><p>Exact recognized terms found in both inputs. Small counts show resume occurrences.</p><div className="pill-wrap">{result.matchedSkills.length ? result.matchedSkills.map(skill => <SkillPill key={skill} skill={skill} count={result.matchedSkillOccurrences?.[skill]} kind="matched"/>) : <p>No direct recognized skill match.</p>}</div></article>
        <article className="panel skill-card"><span className="eyebrow warning">TERMS NOT FOUND</span><h3>Skill gaps <small>{result.missingSkills.length}</small></h3><p>Recognized terms in the job description but not detected in the resume. Absence is not proof of missing ability.</p><div className="pill-wrap">{result.missingSkills.length ? result.missingSkills.map(skill => <SkillPill key={skill} skill={skill} kind="missing"/>) : <p>No recognized skill gaps detected.</p>}</div></article></div>
      <article className="panel roadmap"><div className="section-heading"><div><span className="eyebrow">STEP 03 / NEXT STEPS</span><h3>Prioritized improvement plan</h3></div><span className="mini-label">Ranked by JD mentions</span></div><p className="roadmap-intro">{result.suggestion} Mention skills you have genuinely used; if not, practice and add honest evidence later.</p>
        {gaps.length ? <ol className="gap-list">{visibleGaps.map((gap, index) => <li key={gap.skill}><span className="gap-index">{String(index + 1).padStart(2, '0')}</span><div><strong>{displaySkill(gap.skill)}</strong><p>{gap.action}</p></div><span className="gap-evidence">{gap.jobOccurrences} JD mention{gap.jobOccurrences !== 1 ? 's' : ''}</span></li>)}</ol> : <p className="notice">No recognized skill gaps to prioritize. Strengthen your application with concrete, truthful examples and measurable outcomes.</p>}
        {gaps.length > 5 && <button type="button" className="text-btn" onClick={() => setAllGaps(v => !v)}>{allGaps ? 'Show fewer suggestions' : `Show all ${gaps.length} suggestions`}</button>}
        <small className="method-note">Mention count is a simple prioritization signal, not a determination that a requirement is mandatory.</small>
      </article>
      <details className="panel keyword-panel"><summary>Keyword evidence &amp; TF-IDF details <span>Expand ↓</span></summary><div className="keyword-content"><h3>Top job terms</h3><p>Relative importance in this two-document comparison.</p><div className="keyword-list">{keywords.slice(0, 12).map(([term, value]) => <div className="keyword-row" key={term}><span>{term}</span><div className="meter-track"><span className="meter-purple" style={{ width: `${(value / maxKeyword) * 100}%` }}/></div><code>{value.toFixed(4)}</code></div>)}</div><div className="skill-grid"><div><h4>Resume keywords</h4><div className="pill-wrap">{result.resumeKeywords.map(k => <span className="skill-pill neutral" key={k}>{k}</span>)}</div></div><div><h4>Job description keywords</h4><div className="pill-wrap">{result.jobKeywords.map(k => <span className="skill-pill neutral" key={k}>{k}</span>)}</div></div></div></div></details>
    </section>
  )
}
