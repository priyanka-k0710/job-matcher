import React from 'react'
import ScoreRing from './ScoreRing'
import SkillChip from './SkillChip'

const Card = ({ title, children, accent }) => (
     <div style={{
          background: 'var(--surface)',
          border: `1px solid ${accent || 'var(--border)'}`,
          borderRadius: 'var(--radius)',
          padding: '20px 24px',
          marginBottom: 16
     }}>
          <h3 style={{
               fontSize: 14, fontWeight: 600, color: accent || 'var(--muted)',
               textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14
          }}>
               {title}
          </h3>
          {children}
     </div>
)

export default function ResultPanel({ result }) {
     const tfIdfEntries = Object.entries(result.topJobTermsTfIdf || {})
     const maxScore = tfIdfEntries.length ? tfIdfEntries[0][1] : 1

     return (
          <div style={{ animation: 'fadeUp .5s ease' }}>
               <style>{`@keyframes fadeUp { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:none} }`}</style>

               {/* Score + suggestion */}
               <Card title="Match Result" accent="var(--accent2)">
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 24, alignItems: 'flex-start' }}>
                         <ScoreRing percentage={result.matchPercentage} level={result.matchLevel} />
                         <div style={{ flex: 1, minWidth: 200 }}>
                              <p style={{ color: 'var(--muted)', fontSize: 13, marginBottom: 8 }}>💡 Suggestion</p>
                              <p style={{ fontSize: 14, lineHeight: 1.7 }}>{result.suggestion}</p>
                         </div>
                    </div>
               </Card>

               {/* Skills */}
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                    <Card title={`✅ Matched Skills (${result.matchedSkills.length})`} accent="#00d4aa">
                         {result.matchedSkills.length === 0
                              ? <p style={{ color: 'var(--muted)', fontSize: 13 }}>No direct skill matches found.</p>
                              : result.matchedSkills.map(s => <SkillChip key={s} label={s} type="matched" />)
                         }
                    </Card>
                    <Card title={`❌ Missing Skills (${result.missingSkills.length})`} accent="#ff6b6b">
                         {result.missingSkills.length === 0
                              ? <p style={{ color: 'var(--muted)', fontSize: 13 }}>No skill gaps — great fit!</p>
                              : result.missingSkills.map(s => <SkillChip key={s} label={s} type="missing" />)
                         }
                    </Card>
               </div>

               {/* TF-IDF bar chart */}
               <Card title="Top Job Keywords by TF-IDF Score">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                         {tfIdfEntries.slice(0, 10).map(([term, score]) => (
                              <div key={term} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                   <span style={{ width: 110, fontSize: 12, color: 'var(--text)', textAlign: 'right' }}>
                                        {term}
                                   </span>
                                   <div style={{ flex: 1, background: 'var(--surface2)', borderRadius: 4, height: 14 }}>
                                        <div style={{
                                             width: `${(score / maxScore) * 100}%`,
                                             background: 'linear-gradient(90deg, var(--accent), var(--accent2))',
                                             height: '100%', borderRadius: 4,
                                             transition: 'width 1s ease'
                                        }} />
                                   </div>
                                   <span style={{ width: 48, fontSize: 11, color: 'var(--muted)' }}>
                                        {score.toFixed(4)}
                                   </span>
                              </div>
                         ))}
                    </div>
               </Card>

               {/* Keywords */}
               <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <Card title="Resume Keywords">
                         {result.resumeKeywords.map(k => <SkillChip key={k} label={k} type="neutral" />)}
                    </Card>
                    <Card title="Job Keywords">
                         {result.jobKeywords.map(k => <SkillChip key={k} label={k} type="neutral" />)}
                    </Card>
               </div>
          </div>
     )
}